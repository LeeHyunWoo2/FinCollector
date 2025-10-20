import { SourceData } from '@api/domain/schemas/source-data.schema';
import { NormalizedRecord } from '@api/domain/schemas/normalized-record.schema';

export abstract class NormalizerInterface {
  abstract normalize(batch: SourceData[]): Promise<NormalizedRecord[]>;
}
