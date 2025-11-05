import { NormalizedRecord } from '@api/domain/schemas/normalized-record.schema';

export abstract class RepositoryInterface {
  abstract saveAll(
    records: NormalizedRecord[],
    opts?: { requestId?: string },
  ): Promise<void>;
  abstract findLatestByUnifiedId(
    unifiedId: string,
  ): Promise<NormalizedRecord[]>;
  // TODO: 후속 스프린트에서 조회 API (예: GET /records/:unifiedId)에서 사용
}
