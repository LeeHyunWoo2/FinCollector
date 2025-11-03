import { ErrorCode } from '@api/domain/schemas/error-code.enum';

/**
 * - 서비스 계층은 HTTP를 몰라야 하므로,
 *   HTTP status, Nest HttpException 등을 직접 다루지 않는다.
 *
 * - 대신 이 예외는 "무슨 일이 왜 실패했는지"를 구조화해서 들고 있고,
 *   컨트롤러/전역 필터(HttpExceptionFilter)가 이걸 HTTP 응답으로 바꿔준다.
 */
export class OrchestrationError extends Error {
  public readonly code: ErrorCode;
  public readonly requestId: string;
  public readonly detailMessage: string;

  constructor(args: {
    code: ErrorCode;
    requestId: string;
    detailMessage: string;
  }) {
    super(args.detailMessage);

    this.code = args.code;
    this.requestId = args.requestId;
    this.detailMessage = args.detailMessage;

    // Error 상속 시 프로토타입 재지정
    Object.setPrototypeOf(this, OrchestrationError.prototype);
  }
}
