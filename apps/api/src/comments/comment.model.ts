import { Field, GraphQLISODateTime, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class Comment {
  @Field(() => Int)
  id: number;

  @Field(() => String, { description: '쓴 회원의 이름. 성은 뺀다.' })
  authorName: string;

  @Field(() => Int, { description: '별점. 1부터 5까지' })
  rating: number;

  @Field(() => String, {
    description: '회원이 쓴 그대로의 글. HTML로 다루지 않는다.',
  })
  content: string;

  @Field(() => GraphQLISODateTime)
  createdAt: Date;

  @Field(() => GraphQLISODateTime, {
    description: '마지막으로 고친 때. 고친 적이 없으면 쓴 때',
  })
  updatedAt: Date;

  @Field(() => Boolean, { description: '고친 적이 있는지' })
  isEdited: boolean;
}
