export interface SourceData {
  provider: string; // 기관 ID (e.g. "mockA")
  fetchedAt: string; // ISO timestamp
  payload: unknown; // 기관 원본 포맷
  requestId: string; // 호출 상관관계 ID
}
