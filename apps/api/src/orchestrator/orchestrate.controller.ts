import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { OrchestratorService } from './orchestrator.service';
import { RunOnceDto } from './dto/run-once.dto';

@Controller('orchestrate')
export class OrchestrateController {
  constructor(private readonly orchestrator: OrchestratorService) {}

  /**
   * (스텁) 한 번 실행
   * 실제 로직은 OrchestratorService.runOnce에 채워질 예정.
   */
  @Post('run')
  @HttpCode(HttpStatus.ACCEPTED)
  async runOnce(@Body() body: RunOnceDto) {
    const requestId = crypto.randomUUID?.() ?? `${Date.now()}`;
    await this.orchestrator.runOnce(requestId, body?.params ?? {});
    return { status: 'accepted', requestId };
  }
}
