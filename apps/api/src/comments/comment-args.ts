import { ArgsType, Field, Int } from '@nestjs/graphql';
import { z } from 'zod';
import { parseArgs } from '../common/parse-args.js';

const MAX_CONTENT_LENGTH = 1000;

@ArgsType()
class CommentValues {
  @Field(() => Int, { description: '1부터 5까지' })
  rating: number;

  @Field(() => String, {
    description: `앞뒤 공백을 빼고 1자부터 ${MAX_CONTENT_LENGTH}자까지`,
  })
  content: string;
}

@ArgsType()
export class CreateCommentArgs extends CommentValues {
  @Field(() => Int)
  itemId: number;
}

@ArgsType()
export class UpdateCommentArgs extends CommentValues {
  @Field(() => Int)
  id: number;
}

const commentValuesSchema = z.object({
  rating: z.number().int().min(1).max(5),
  content: z
    .string()
    .trim()
    .min(1)
    .max(MAX_CONTENT_LENGTH)
    // DB의 글자 칸에 쓸 수 없는 문자라 넘기면 서버 오류가 난다.
    .refine((content) => !content.includes('\0')),
});

const createCommentArgsSchema = commentValuesSchema.extend({
  itemId: z.number().int(),
});

const updateCommentArgsSchema = commentValuesSchema.extend({
  id: z.number().int(),
});

export function parseCreateCommentArgs(
  args: CreateCommentArgs,
): CreateCommentArgs {
  return parseArgs(createCommentArgsSchema, args);
}

export function parseUpdateCommentArgs(
  args: UpdateCommentArgs,
): UpdateCommentArgs {
  return parseArgs(updateCommentArgsSchema, args);
}
