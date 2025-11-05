import { Injectable } from '@nestjs/common';
import { CollectorInterface } from '../interfaces/collector.interface';
import { SourceData } from '@api/domain/schemas/source-data.schema';

@Injectable()
export class MockProviderImpl extends CollectorInterface {
  async collect(
    requestId: string,
    params: Record<string, unknown>,
  ): Promise<SourceData[]> {
    const now = new Date().toISOString();

    // 최소한의 가짜 데이터 (실제 기관 API를 흉내냄)
    // TODO: 후속 스프린트에서 loan/stock 등 다른 mock provider 시나리오 추가
    return [
      {
        provider: 'mock-bank',
        fetchedAt: now,
        payload: { balance: 12345, currency: 'KRW', ...params },
        requestId,
      },
      {
        provider: 'mock-card',
        fetchedAt: now,
        payload: { limit: 5000, used: 3200 },
        requestId,
      },
    ];
  }
}
