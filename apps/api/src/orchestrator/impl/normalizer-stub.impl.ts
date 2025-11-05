import { Injectable } from '@nestjs/common';
import { NormalizerInterface } from '../interfaces/normalizer.interface';
import { SourceData } from '@api/domain/schemas/source-data.schema';
import { NormalizedRecord } from '@api/domain/schemas/normalized-record.schema';
import { createHash } from 'crypto';

@Injectable()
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
        unifiedId: 'U-TEST',
        // TODO: 후속 스프린트에서 실제 user/account 식별자(unifiedId)로 교체
        category: item.provider.includes('card') ? 'card' : 'asset',
        // TODO: provider별 카테고리/도메인 매핑 규칙 정리 (card/loan/asset/misc)
        lastUpdatedAt: now,
        versionHash: dataHash,
        data: item.payload as Record<string, unknown>,
        // TODO: payload → data 정규화 스키마 설계 (필드명/구조 통일)
        sourceRequestId: item.requestId,
      };
    });
  }
}
