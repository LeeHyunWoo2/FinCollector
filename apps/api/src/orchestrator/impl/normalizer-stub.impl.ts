import { NormalizerInterface } from '../interfaces/normalizer.interface';
import { SourceData } from '@api/domain/schemas/source-data.schema';
import { NormalizedRecord } from '@api/domain/schemas/normalized-record.schema';
import { createHash } from 'crypto';

export class NormalizerStubImpl extends NormalizerInterface {
  async normalize(batch: SourceData[]): Promise<NormalizedRecord[]> {
    const now = new Date().toISOString();

    return batch.map((item) => {
      const dataHash = createHash('md5')
        .update(JSON.stringify(item.payload))
        .digest('hex')
        .slice(0, 8);

      return {
        org: item.provider,
        unifiedId: 'U-TEST', // 후속 스프린트에서 실제 userId 등으로 교체
        category: item.provider.includes('card') ? 'card' : 'asset',
        lastUpdatedAt: now,
        versionHash: dataHash,
        data: item.payload as Record<string, unknown>,
        sourceRequestId: item.requestId,
      };
    });
  }
}
