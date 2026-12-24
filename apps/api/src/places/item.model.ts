import { Field, Int, ObjectType, registerEnumType } from '@nestjs/graphql';
import { FestivalStatus } from './festival-status.js';

export enum ItemType {
  FESTIVAL = 'FESTIVAL',
  ATTRACTION = 'ATTRACTION',
}

registerEnumType(ItemType, { name: 'ItemType' });
registerEnumType(FestivalStatus, { name: 'FestivalStatus' });

@ObjectType()
export class Item {
  @Field(() => Int, { description: 'TourAPI 콘텐츠 ID' })
  id: number;

  @Field(() => ItemType)
  type: ItemType;

  @Field(() => String, { description: '영어 이름' })
  name: string;

  @Field(() => String, { description: '한글 이름' })
  nameKo: string;

  @Field(() => String, { nullable: true, description: '시·도의 영어 이름' })
  region: string | null;

  @Field(() => String, { nullable: true, description: '대표 사진의 주소' })
  imageUrl: string | null;

  @Field(() => String, {
    nullable: true,
    description: '축제만. YYYY-MM-DD',
  })
  startDate: string | null;

  @Field(() => String, {
    nullable: true,
    description: '축제만. YYYY-MM-DD',
  })
  endDate: string | null;

  @Field(() => FestivalStatus, {
    nullable: true,
    description: '축제만. 한국 날짜로 계산한다.',
  })
  status: FestivalStatus | null;

  @Field(() => String, {
    nullable: true,
    description: '관광지만. 분류의 영어 이름',
  })
  category: string | null;
}

@ObjectType()
export class ItemPage {
  @Field(() => [Item])
  items: Item[];

  @Field(() => Int, { description: '현재 페이지. 1부터 시작한다.' })
  page: number;

  @Field(() => Int, { description: '전체 페이지 수' })
  totalPages: number;

  @Field(() => Int, { description: '전체 건수' })
  totalCount: number;
}
