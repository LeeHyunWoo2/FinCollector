import { Injectable, Logger } from '@nestjs/common';
import { MikroORM } from '@mikro-orm/core';
import { RepositoryInterface } from '../interfaces/repository.interface';
import { NormalizedRecord as SchemaRecord } from '@api/domain/schemas/normalized-record.schema';
import { NormalizedRecord as EntityRecord } from '@api/db/entities/normalized-record.entity';

@Injectable()
export class DatabaseRepositoryImpl extends RepositoryInterface {
  private readonly logger = new Logger(DatabaseRepositoryImpl.name);

  constructor(private readonly orm: MikroORM) {
    super();
  }

  async saveAll(
    records: SchemaRecord[],
    opts?: { requestId?: string },
  ): Promise<void> {
    const { requestId } = opts ?? {};
    const em = this.orm.em.fork();

    await em.transactional(async (trx) => {
      for (const r of records) {
        const existing = await trx.findOne(EntityRecord, {
          providerId: r.org,
          userId: r.unifiedId,
          versionHash: r.versionHash,
        });

        if (existing) {
          this.logger.debug(
            `[SKIP] Duplicate record (${r.org}/${r.unifiedId}/${r.versionHash})`,
          );
          continue;
        }

        const entity = em.create(EntityRecord, {
          providerId: r.org,
          userId: r.unifiedId,
          versionHash: r.versionHash,
          payload: r,
          createdAt: new Date(r.lastUpdatedAt),
          updatedAt: new Date(r.lastUpdatedAt),
        });

        await trx.persistAndFlush(entity);

        this.logger.log(
          `[SAVE] New version for ${r.org}/${r.unifiedId}/${r.versionHash} (req=${requestId})`,
        );
      }
    });

    this.logger.log(`Processed ${records.length} records (req=${requestId})`);
  }

  async findLatestByUnifiedId(unifiedId: string): Promise<SchemaRecord[]> {
    const em = this.orm.em.fork();
    const entities = await em.find(EntityRecord, { userId: unifiedId });
    // TODO: createdAt/updatedAt 기준 정렬 및 페이지네이션 전략 설계
    return entities.map((e) => e.payload as SchemaRecord);
  }
}
