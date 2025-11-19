## Sprint 2 — Orchestrator 흐름(collect → normalize → save) 기본 완성

- OrchestratorService 전체 동작 흐름 구성
- 단계별 로그 규칙(phase) 정리
- Collector/Normalizer/Repository는 아직 추상화 상태
- 실패 발생 시 OrchestrationError로 일관되게 처리