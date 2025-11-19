## Step 1 — 프로젝트 기본 구조 & 공통 기능 마련

- Fastify + NestJS로 기본 서버 틀 구성
- ConfigModule + Joi로 환경변수 검증 구조 적용
- RequestId Interceptor로 요청 추적 기능 도입
- Pino Logger 기반 공통 로그 시스템 구성
- HttpExceptionFilter로 예외 처리 흐름 정리
- OrchestrationError로 서비스 로직과 HTTP 로직 분리
- Collector / Normalizer / Repository 인터페이스 정의
- 도메인 스키마(SourceData, NormalizedRecord) 정의
- 레이어 구분(interface/impl) 기본 뼈대 구성

## Step 2 — Orchestrator 흐름(collect → normalize → save) 기본 완성

- OrchestratorService 전체 동작 흐름 구성
- 단계별 로그 규칙(phase) 정리
- Collector/Normalizer/Repository는 아직 추상화 상태
- 실패 발생 시 OrchestrationError로 일관되게 처리

## Step 3 — ProviderRunner & CircuitBreaker로 안정성 강화

- ProviderRunner로 재시도, 타임아웃, 지연 전략 추가
- CircuitBreaker로 실패 횟수에 따라 호출 차단
- Orchestrator에 Runner + CircuitBreaker 결합
- 실패 누적, 대기시간, 시험 호출 구조 도입
