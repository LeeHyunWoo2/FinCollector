export class CircuitBreaker {
  private failureCount = 0;
  private state: 'CLOSED' | 'OPEN' | 'HALF_OPEN' = 'CLOSED';
  private nextAttemptAt = 0;

  constructor(
    private readonly failThreshold = 3,
    private readonly coolOffMs = 10000,
  ) {}

  /**
   * 호출 전 체크
   * - OPEN 상태이고 쿨다운 중이면 막는다.
   * - 쿨다운 지났으면 HALF_OPEN으로 전환해 시험 호출 1회 허용한다.
   */
  canRequest(): boolean {
    const now = Date.now();

    if (this.state === 'OPEN') {
      if (now < this.nextAttemptAt) {
        return false;
      }
      this.state = 'HALF_OPEN';
      return true;
    }

    return true;
  }

  onSuccess() {
    this.failureCount = 0;
    this.state = 'CLOSED';
  }

  onFailure() {
    this.failureCount += 1;

    // HALF_OPEN에서 실패 -> 다시 OPEN
    if (this.state === 'HALF_OPEN') {
      this.openCircuit();
      return;
    }

    // CLOSED 상태에서 누적 실패가 임계치 이상 -> OPEN
    if (this.failureCount >= this.failThreshold && this.state === 'CLOSED') {
      this.openCircuit();
    }
  }

  private openCircuit() {
    this.state = 'OPEN';
    this.nextAttemptAt = Date.now() + this.coolOffMs;
  }

  getState() {
    return this.state;
  }

  getFailureCount() {
    return this.failureCount;
  }
}
