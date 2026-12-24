import { AppError } from '#errors';

// 묶음 전체를 보내지 못했다. 장소의 문제가 아니므로 번역 실패로 세지 않는다.
export class TranslationError extends AppError {
  constructor(reason: string, cause?: unknown) {
    super('EXTERNAL_SERVICE_ERROR', {
      message: `Gemini 호출에 실패했습니다: ${reason}`,
      cause,
    });
    this.name = 'TranslationError';
  }
}

// 하루 한도에 닿음. 다시 시도하지 않고 멈췄다가 다음 실행에서 이어서 한다.
export class TranslationLimitError extends TranslationError {
  constructor(cause?: unknown) {
    super('하루 요청 한도에 닿았습니다.', cause);
    this.name = 'TranslationLimitError';
  }
}
