import { SourceData } from '@api/domain/schemas/source-data.schema';

export abstract class CollectorInterface {
  abstract collect(
    requestId: string,
    params: Record<string, unknown>,
  ): Promise<SourceData[]>;
}
