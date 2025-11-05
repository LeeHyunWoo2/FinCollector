import { Module } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { MockProviderImpl } from '@api/orchestrator/impl/mock-provider.impl';
import { DatabaseRepositoryImpl } from '@api/orchestrator/impl/database-repository.impl';
import { OrchestrateController } from '@api/orchestrator/orchestrate.controller';
import { NormalizerStubImpl } from '@api/orchestrator/impl/normalizer-stub.impl';
import { DatabaseModule } from '@api/db/database.module';

import { CollectorInterface } from '@api/orchestrator/interfaces/collector.interface';
import { RepositoryInterface } from '@api/orchestrator/interfaces/repository.interface';
import { NormalizerInterface } from '@api/orchestrator/interfaces/normalizer.interface';

@Module({
  imports: [DatabaseModule],
  controllers: [OrchestrateController],
  providers: [
    OrchestratorService,
    MockProviderImpl,
    DatabaseRepositoryImpl,
    NormalizerStubImpl,
    { provide: CollectorInterface, useExisting: MockProviderImpl },
    { provide: RepositoryInterface, useExisting: DatabaseRepositoryImpl },
    { provide: NormalizerInterface, useExisting: NormalizerStubImpl },
  ],
  exports: [OrchestratorService],
})
export class OrchestratorModule {}
