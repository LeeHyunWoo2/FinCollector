import { Entity, PrimaryKey, Property, JsonType } from '@mikro-orm/core';
import { randomUUID } from 'node:crypto';

@Entity({ tableName: 'normalized_records' })
export class NormalizedRecord {
  @PrimaryKey({ type: 'uuid' })
  id: string = randomUUID(); // 앱 레벨에서 uuid 부여

  @Property({ length: 64 })
  providerId!: string; // 수집 기관 식별자(예: 'mock-01')

  @Property({ nullable: true, length: 64 })
  userId?: string; // 선택: 사용자 식별

  @Property({ type: JsonType })
  payload!: unknown; // 정규화된 결과(JSON)

  @Property({ type: 'timestamptz' })
  createdAt: Date = new Date();

  @Property({ type: 'timestamptz', onUpdate: () => new Date() })
  updatedAt: Date = new Date();
}
