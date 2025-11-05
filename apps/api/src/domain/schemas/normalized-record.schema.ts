export interface NormalizedRecord {
  org: string; // 기관 ID
  unifiedId: string; // 사용자/계정 등 공통 식별자
  category: 'card' | 'loan' | 'asset' | 'misc';
  // TODO: 카테고리별 공통 필드/도메인 모델 정의 (card/loan/asset/misc 케이스 구체화)
  lastUpdatedAt: string; // ISO timestamp (정규화 기준 시각)
  versionHash: string; // 내용 해시(아이템포턴시/중복제거용)
  data: Record<string, unknown>; // 정규화된 본문
  sourceRequestId: string; // 상관관계 추적
}
