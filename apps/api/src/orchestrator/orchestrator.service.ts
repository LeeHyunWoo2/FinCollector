import { Injectable, Logger } from '@nestjs/common';
import { CollectorInterface } from './interfaces/collector.interface';
import { NormalizerInterface } from './interfaces/normalizer.interface';
import { RepositoryInterface } from './interfaces/repository.interface';

import { CircuitBreaker } from './impl/circuit-breaker.util';
import { ProviderRunner } from './impl/provider-runner.util';

import { ErrorCode } from '../domain/schemas/error-code.enum';
import { SourceData } from '../domain/schemas/source-data.schema';
import { NormalizedRecord } from '../domain/schemas/normalized-record.schema';

import { OrchestrationError } from '../common/errors/orchestration.error';

@Injectable()
export class OrchestratorService {
  private readonly logger = new Logger(OrchestratorService.name);

  /**
   * 공급자(collector)의 안정성을 관리하기 위한 서킷 브레이커.
   * - CLOSED: 정상 상태
   * - OPEN: 연속 실패가 임계치를 넘어서 호출을 차단
   * - HALF_OPEN: 쿨다운 이후 시험 호출 1회 허용
   *
   * 설정값:
   *  - failThreshold = 3 : 연속 3회 실패하면 OPEN 전환
   *  - coolOffMs = 10000 : 10초 동안 OPEN 유지 후 HALF_OPEN
   */
  private readonly collectorBreaker = new CircuitBreaker(3, 10000);

  constructor(
    private readonly collector: CollectorInterface,
    private readonly normalizer: NormalizerInterface,
    private readonly repository: RepositoryInterface,
  ) {}

  /**
   * 외부 기관(collector)에서 원본 데이터를 수집하고,
   * 정규화 후, 트랜잭션 단위로 DB에 저장한다.
   */
  async runOnce(
    requestId: string,
    params: Record<string, unknown>,
  ): Promise<void> {
    this.logger.log(`[${requestId}] Starting orchestration`);

    const runner = new ProviderRunner(this.collectorBreaker, {
      timeoutMs: 3000, // 응답 지연 상한 (3초)
      maxRetries: 3, // 백오프 재시도 횟수
      baseDelayMs: 200, // 첫 백오프(ms), 이후 2배씩 증가
    });

    let source: SourceData[];
    try {
      source = await runner.run<SourceData[]>(() =>
        this.collector.collect(requestId, params),
      );
    } catch (err: unknown) {
      const rawMessage = err instanceof Error ? err.message : 'UNKNOWN';

      let code: ErrorCode = ErrorCode.UNKNOWN;
      if (rawMessage === 'TIMEOUT') {
        code = ErrorCode.TIMEOUT;
      } else if (rawMessage === 'CIRCUIT_OPEN') {
        code = ErrorCode.CIRCUIT_OPEN;
      } else {
        // collector 쪽 문제(네트워크, 5xx 등)
        code = ErrorCode.TRANSIENT_UPSTREAM_ERROR;
      }

      this.logger.error(
        `[${requestId}] Collector failed (${code}): ${rawMessage}`,
        err instanceof Error ? err.stack : undefined,
      );

      throw new OrchestrationError({
        code,
        requestId,
        detailMessage: `Collector unavailable: ${rawMessage}`,
      });
    }

    this.logger.log(`[${requestId}] Collected ${source.length} items`);

    // 정규화
    let normalized: NormalizedRecord[];
    try {
      normalized = await this.normalizer.normalize(source);
    } catch (err: unknown) {
      this.logger.error(
        `[${requestId}] Normalization failed`,
        err instanceof Error ? err.stack : undefined,
      );

      throw new OrchestrationError({
        code: ErrorCode.NORMALIZATION_FAILED,
        requestId,
        detailMessage: 'Failed to normalize upstream data',
      });
    }

    this.logger.log(`[${requestId}] Normalized ${normalized.length} items`);

    // 저장 단계
    try {
      await this.repository.saveAll(normalized, { requestId });
    } catch (err: unknown) {
      this.logger.error(
        `[${requestId}] Repository save failed`,
        err instanceof Error ? err.stack : undefined,
      );

      throw new OrchestrationError({
        code: ErrorCode.TRANSACTION_FAILED,
        requestId,
        detailMessage: 'Failed to persist records transactionally',
      });
    }

    this.logger.log(
      `[${requestId}] Save completed (breaker=${this.collectorBreaker.getState()} fails=${this.collectorBreaker.getFailureCount()})`,
    );
  }
}
