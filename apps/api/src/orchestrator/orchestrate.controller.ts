import { Body, Controller, Post } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { RequestId } from '../common/decorators/request-id.decorator';
import { RunOnceDto } from '@api/orchestrator/dto/run-once.dto';

// TODO: 후속 스프린트에서 unifiedId 기준 조회 API (예: GET /orchestrate/records/:unifiedId) 추가
//  RepositoryInterface.findLatestByUnifiedId()를 활용해 최근 스냅샷 조회

@Controller('orchestrate')
export class OrchestrateController {
  constructor(private readonly orchestratorService: OrchestratorService) {}

  @Post('run')
  async runOnce(@RequestId() requestId: string, @Body() body: RunOnceDto) {
    await this.orchestratorService.runOnce(requestId, body.params ?? {});
    return {
      ok: true,
      requestId,
    };
  }
}
