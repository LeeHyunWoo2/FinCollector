import { Injectable, Logger } from '@nestjs/common';
import { RepositoryInterface } from '../interfaces/repository.interface';
import { NormalizedRecord } from '@api/domain/schemas/normalized-record.schema';

@Injectable()
export class InMemoryRepositoryImpl extends RepositoryInterface {
  private readonly logger = new Logger(InMemoryRepositoryImpl.name);
  private readonly store = new Map<string, NormalizedRecord[]>();

  async saveAll(
    records: NormalizedRecord[],
    opts?: { requestId?: string },
  ): Promise<void> {
    const { requestId } = opts ?? {};
    for (const record of records) {
      const existing = this.store.get(record.unifiedId) ?? [];
      existing.push(record);
      this.store.set(record.unifiedId, existing);
    }
    this.logger.log(`Saved ${records.length} records (req=${requestId})`);
  }

  async findLatestByUnifiedId(unifiedId: string): Promise<NormalizedRecord[]> {
    return this.store.get(unifiedId) ?? [];
  }
}
