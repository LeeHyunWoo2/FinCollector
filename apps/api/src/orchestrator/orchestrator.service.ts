import { Injectable, Logger } from '@nestjs/common';
import { CollectorInterface } from './interfaces/collector.interface';
import { NormalizerInterface } from './interfaces/normalizer.interface';
import { RepositoryInterface } from './interfaces/repository.interface';

@Injectable()
export class OrchestratorService {
  private readonly logger = new Logger(OrchestratorService.name);

  constructor(
    private readonly collector: CollectorInterface,
    private readonly normalizer: NormalizerInterface,
    private readonly repository: RepositoryInterface,
  ) {}

  async runOnce(
    requestId: string,
    params: Record<string, unknown>,
  ): Promise<void> {
    this.logger.log(`[${requestId}] Starting orchestration`);

    const source = await this.collector.collect(requestId, params);
    this.logger.log(`[${requestId}] Collected ${source.length} items`);

    const normalized = await this.normalizer.normalize(source);
    this.logger.log(`[${requestId}] Normalized ${normalized.length} items`);

    await this.repository.saveAll(normalized, { requestId });
    this.logger.log(`[${requestId}] Save completed`);
  }
}
