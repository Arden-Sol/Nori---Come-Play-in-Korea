import { ArgsType, Field } from '@nestjs/graphql';
import { z } from 'zod';
import { PageArgs, pageArgsSchema, parseArgs } from './page-args.js';

const MAX_SEARCH_LENGTH = 100;

@ArgsType()
export class ListArgs extends PageArgs {
  @Field(() => String, {
    nullable: true,
    description: `이름과 주소에서 찾을 검색어. ${MAX_SEARCH_LENGTH}자까지`,
  })
  search?: string | null;
}

const listArgsSchema = pageArgsSchema.extend({
  search: z
    .string()
    .trim()
    // 글자를 자음과 모음으로 나누어 보내는 기기가 있어 저장한 모양으로 맞춘다.
    .normalize('NFC')
    .max(MAX_SEARCH_LENGTH)
    // DB의 글자 칸에 쓸 수 없는 문자라 넘기면 서버 오류가 난다.
    .refine((search) => !search.includes('\0'))
    .nullish(),
});

export function parseListArgs(args: ListArgs): ListArgs {
  return parseArgs(listArgsSchema, args);
}
