import { Field, Int, ObjectType } from '@nestjs/graphql';

// 이메일과 Google 계정 식별값은 응답에 넣지 않는다.
@ObjectType()
export class User {
  @Field(() => Int)
  id: number;

  @Field(() => String, { description: '성을 뺀 이름' })
  name: string;
}
