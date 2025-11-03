import { Entity, PrimaryKey, Property, JsonType } from '@mikro-orm/core';
import { randomUUID } from 'node:crypto';

@Entity({ tableName: 'normalized_records' })
export class NormalizedRecord {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID();

  @Property({ length: 64 })
  providerId!: string; // 수집 기관 식별

  @Property({ nullable: true, length: 64 })
  userId?: string; // 사용자 식별

  @Property({ length: 64 })
  versionHash!: string; // 중복방지 및 스냅샷 식별

  @Property({ type: JsonType })
  payload!: unknown; // 정규화된 결과

  @Property({ type: 'timestamptz' })
  createdAt: Date = new Date();

  @Property({ type: 'timestamptz', onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
