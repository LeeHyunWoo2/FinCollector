import { NormalizedRecord } from '@api/domain/schemas/normalized-record.schema';

export abstract class RepositoryInterface {
  abstract saveAll(
    records: NormalizedRecord[],
    opts?: { requestId?: string },
  ): Promise<void>;
  abstract findLatestByUnifiedId(
    unifiedId: string,
  ): Promise<NormalizedRecord[]>;
}
