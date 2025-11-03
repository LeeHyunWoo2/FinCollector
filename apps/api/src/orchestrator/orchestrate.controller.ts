import { Body, Controller, Post } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { RequestId } from '../common/decorators/request-id.decorator';

class RunOnceBodyDto {
  params!: Record<string, unknown>;
}

@Controller('orchestrate')
export class OrchestrateController {
  constructor(private readonly orchestratorService: OrchestratorService) {}

  @Post('run')
  async runOnce(@RequestId() requestId: string, @Body() body: RunOnceBodyDto) {
    await this.orchestratorService.runOnce(requestId, body.params ?? {});
    return {
      ok: true,
      requestId,
    };
  }
}
