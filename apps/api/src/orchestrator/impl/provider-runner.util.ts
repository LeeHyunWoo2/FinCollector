import { CircuitBreaker } from './circuit-breaker.util';

export type ProviderCall<T> = () => Promise<T>;

export class ProviderRunner {
  constructor(
    private readonly breaker: CircuitBreaker,
    private readonly options: {
      timeoutMs: number;
      maxRetries: number;
      baseDelayMs: number;
    },
  ) {}

  async run<T>(call: ProviderCall<T>): Promise<T> {
    if (!this.breaker.canRequest()) {
      throw new Error('CIRCUIT_OPEN');
    }

    let attempt = 0;
    while (true) {
      try {
        attempt++;
        const result = await this.runWithTimeout(call, this.options.timeoutMs);
        this.breaker.onSuccess();
        return result;
      } catch (err) {
        if (attempt >= this.options.maxRetries) {
          this.breaker.onFailure();
          throw err;
        }

        const delayMs = this.options.baseDelayMs * Math.pow(2, attempt - 1); // 1x 2x 4x ...
        await this.sleep(delayMs);
      }
    }
  }

  private async runWithTimeout<T>(
    call: ProviderCall<T>,
    timeoutMs: number,
  ): Promise<T> {
    return await Promise.race([
      call(),
      new Promise<never>((_, reject) => {
        setTimeout(() => reject(new Error('TIMEOUT')), timeoutMs);
      }),
    ]);
  }

  private async sleep(ms: number) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}
