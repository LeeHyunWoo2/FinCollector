import { INestApplication, HttpStatus } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { OrchestratorService } from '../src/orchestrator/orchestrator.service';
import { OrchestrationError } from '../src/common/errors/orchestration.error';
import { ErrorCode } from '../src/domain/schemas/error-code.enum';

// 가짜 OrchestratorService - 성공 시나리오
class OrchestratorServiceFakeSuccess {
  async runOnce(_requestId: string, _params: Record<string, unknown>) {
    return;
  }
}

// 가짜 OrchestratorService - 실패 시나리오
class OrchestratorServiceFakeFailure {
  async runOnce(requestId: string, _params: Record<string, unknown>) {
    throw new OrchestrationError({
      code: ErrorCode.TRANSIENT_UPSTREAM_ERROR,
      requestId,
      detailMessage: '모의 업스트림 에러 (테스트용)',
    });
  }
}

describe('OrchestrateController (e2e)', () => {
  let app: INestApplication;

  afterEach(async () => {
    if (app) await app.close();
  });

  describe('성공 경로 테스트', () => {
    beforeAll(async () => {
      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(OrchestratorService)
        .useClass(OrchestratorServiceFakeSuccess)
        .compile();

      app = moduleFixture.createNestApplication();
      await app.init();
    });

    it('202 상태 코드와 요청 ID를 반환해야 합니다.', async () => {
      const res = await request(app.getHttpServer())
        .post('/orchestrate/run')
        .send({ params: { userId: 'U1' } })
        .expect(HttpStatus.ACCEPTED);

      expect(res.body).toHaveProperty('ok', true);
      expect(typeof res.body.requestId).toBe('string');
      expect(res.headers).toHaveProperty('x-request-id');
      expect(res.headers['x-request-id']).toBe(res.body.requestId);
    });
  });

  describe('실패 경로 테스트)', () => {
    beforeAll(async () => {
      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [AppModule],
      })
        .overrideProvider(OrchestratorService)
        .useClass(OrchestratorServiceFakeFailure)
        .compile();

      app = moduleFixture.createNestApplication();
      await app.init();
    });

    it('적절한 에러 응답을 반환해야 합니다.', async () => {
      const res = await request(app.getHttpServer())
        .post('/orchestrate/run')
        .send({ params: { userId: 'U1' } });

      expect(res.status).toBe(HttpStatus.BAD_GATEWAY);

      expect(res.body).toHaveProperty('statusCode', HttpStatus.BAD_GATEWAY);
      expect(res.body).toHaveProperty(
        'code',
        ErrorCode.TRANSIENT_UPSTREAM_ERROR,
      );
      expect(res.body).toHaveProperty('message');
      expect(res.body).toHaveProperty('requestId');
      expect(res.body).toHaveProperty('timestamp');
      expect(res.headers['x-request-id']).toBe(res.body.requestId);
    });
  });

  describe('실제 서비스 통합 테스트', () => {
    beforeAll(async () => {
      const moduleFixture = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      app = moduleFixture.createNestApplication();
      await app.init();
    });

    it('전체 서비스 흐름이 정상적으로 실행되어 상태 코드 202와 요청 ID를 반환해야 합니다', async () => {
      const res = await request(app.getHttpServer())
        .post('/orchestrate/run')
        .send({ params: { userId: 'REAL-PIPELINE-TEST' } })
        .expect(HttpStatus.ACCEPTED);

      expect(res.body).toHaveProperty('ok', true);
      expect(typeof res.body.requestId).toBe('string');
      expect(res.headers['x-request-id']).toBe(res.body.requestId);
    });
  });
});
