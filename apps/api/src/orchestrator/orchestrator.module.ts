import { Module } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { MockProviderImpl } from '@api/orchestrator/impl/mock-provider.impl';
import { InMemoryRepositoryImpl } from '@api/orchestrator/impl/in-memory-repository.impl';
import { OrchestrateController } from '@api/orchestrator/orchestrate.controller';

// NormalizerInterface 구현체는 스프린트 1 후반에 추가 예정
class NormalizerStub /* implements NormalizerInterface */ {
  // normalize(_batch: SourceData[]): Promise<NormalizedRecord[]> { ... }
}

@Module({
  controllers: [OrchestrateController],
  providers: [
    OrchestratorService,
    MockProviderImpl,
    InMemoryRepositoryImpl,
    { provide: 'CollectorInterface', useExisting: MockProviderImpl },
    { provide: 'RepositoryInterface', useExisting: InMemoryRepositoryImpl },
    { provide: 'NormalizerInterface', useClass: NormalizerStub }, // 임시 바인딩
  ],
  exports: [OrchestratorService],
})
export class OrchestratorModule {}
