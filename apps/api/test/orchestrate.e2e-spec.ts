import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { OrchestratorService } from '../src/orchestrator/orchestrator.service';

class OrchestratorServiceFakeSuccess {
  async runOnce(_requestId: string, _params: Record<string, unknown>) {
    // no-op: pretend success
  }
}
class OrchestratorServiceFakeFailure {
  async runOnce(_requestId: string, _params: Record<string, unknown>) {
    throw new Error('orchestrator failed (fake)');
  }
}

describe('OrchestrateController (e2e)', () => {
  let app: INestApplication;

  describe('success path', () => {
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

    afterAll(async () => {
      await app.close();
    });

    it('/orchestrate/run (POST) -> 202 accepted', async () => {
      await request(app.getHttpServer())
        .post('/orchestrate/run')
        .send({ params: { userId: 'U1' } })
        .expect(202)
        .expect((res) => {
          expect(res.body).toHaveProperty('status', 'accepted');
          expect(res.body).toHaveProperty('requestId');
        });
    });
  });

  describe('failure path', () => {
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

    afterAll(async () => {
      await app.close();
    });

    it('/orchestrate/run (POST) -> 5xx error', async () => {
      await request(app.getHttpServer())
        .post('/orchestrate/run')
        .send({ params: { userId: 'U1' } })
        .expect((res) => {
          // 전역 예외 필터 적용 상태에 따라 500/502 등 달라질 수 있음
          expect(res.status).toBeGreaterThanOrEqual(500);
          expect(res.status).toBeLessThan(600);
          // 공통 에러 포맷 확정 전이므로, message 존재만 체크
          expect(res.body).toHaveProperty('message');
        });
    });
  });

  describe('real orchestrator flow (e2e)', () => {
    let app: INestApplication;

    beforeAll(async () => {
      const moduleFixture = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      app = moduleFixture.createNestApplication();
      await app.init();
    });

    afterAll(async () => {
      await app.close();
    });

    it('/orchestrate/run (POST) executes full pipeline', async () => {
      const res = await request(app.getHttpServer())
        .post('/orchestrate/run')
        .send({ params: { userId: 'TEST1' } })
        .expect(202);

      expect(res.body).toHaveProperty('status', 'accepted');
      expect(res.body).toHaveProperty('requestId');
    });
  });
});
