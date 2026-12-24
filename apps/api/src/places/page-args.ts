import { ArgsType, Field, Int } from '@nestjs/graphql';
import { z } from 'zod';
import { AppError } from '#errors';
import { ERROR_MESSAGE } from '#constants';

const MAX_PAGE_SIZE = 24;

@ArgsType()
export class PageArgs {
  @Field(() => Int, { defaultValue: 1, description: '1 이상' })
  page: number;

  @Field(() => Int, {
    defaultValue: MAX_PAGE_SIZE,
    description: `1부터 ${MAX_PAGE_SIZE}까지`,
  })
  pageSize: number;
}

export const pageArgsSchema = z.object({
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1).max(MAX_PAGE_SIZE),
});

// 전역 검증 파이프는 GraphQL로 받은 값을 검사하지 않으므로 여기서 검사한다.
export function parseArgs<T>(schema: z.ZodType<T>, args: unknown): T {
  const result = schema.safeParse(args);
  if (!result.success) {
    throw new AppError('BAD_USER_INPUT', {
      message: ERROR_MESSAGE.VALIDATION_FAILED,
      details: z.flattenError(result.error).fieldErrors,
    });
  }
  return result.data;
}
