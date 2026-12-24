import { Injectable } from '@nestjs/common';
import { db } from '#prisma/db.js';
import { koreanDate } from '../sync/korean-date.js';
import { festivalStatus } from './festival-status.js';
import { categoryLabel, regionLabel } from './item-labels.js';
import { type Item, type ItemPage, ItemType } from './item.model.js';
import type { PageArgs } from './page-args.js';

const LANGUAGE = 'en';

const CARD_FIELDS = [
  'id',
  'type',
  'nameKo',
  'regionCode',
  'category1',
  'imageUrl',
  'startDate',
  'endDate',
] as const;

type CardRow = {
  id: number;
  type: string;
  nameKo: string;
  regionCode: string | null;
  category1: string | null;
  imageUrl: string | null;
  startDate: string | null;
  endDate: string | null;
};

@Injectable()
export class ItemsService {
  // 진행 중인 축제를 종료일이 가까운 순으로, 그다음 예정된 축제를 시작일이 가까운 순으로 돌려준다.
  async listFestivals(
    { page, pageSize }: PageArgs,
    today = koreanDate(),
  ): Promise<ItemPage> {
    const festivals = visibleItems(ItemType.FESTIVAL).where((place) =>
      place.endDate.gte(today),
    );
    const [rows, { totalCount }] = await Promise.all([
      festivals
        .select(...CARD_FIELDS)
        .include('translations', (translations) =>
          translations.where({ language: LANGUAGE }).select('name'),
        )
        .orderBy([
          (place, { fns }) =>
            fns.raw`CASE WHEN ${place.startDate} > ${today}::date THEN 1 ELSE 0 END`
              .returns('pg/int4@1')
              .asc(),
          (place, { fns }) =>
            fns.raw`CASE WHEN ${place.startDate} > ${today}::date THEN ${place.startDate} ELSE ${place.endDate} END`
              .returns('pg/date@1')
              .asc(),
          (place) => place.id.asc(),
        ])
        .limit(pageSize)
        .offset((page - 1) * pageSize)
        .all(),
      festivals.aggregate((aggregate) => ({ totalCount: aggregate.count() })),
    ]);
    return toItemPage(rows, totalCount, { page, pageSize }, today);
  }

  // 최근에 수정된 관광지부터 돌려준다.
  async listAttractions(
    { page, pageSize }: PageArgs,
    today = koreanDate(),
  ): Promise<ItemPage> {
    const attractions = visibleItems(ItemType.ATTRACTION);
    const [rows, { totalCount }] = await Promise.all([
      attractions
        .select(...CARD_FIELDS)
        .include('translations', (translations) =>
          translations.where({ language: LANGUAGE }).select('name'),
        )
        .orderBy([
          (place) => place.sourceModifiedAt.desc(),
          (place) => place.id.asc(),
        ])
        .limit(pageSize)
        .offset((page - 1) * pageSize)
        .all(),
      attractions.aggregate((aggregate) => ({ totalCount: aggregate.count() })),
    ]);
    return toItemPage(rows, totalCount, { page, pageSize }, today);
  }
}

// 영어 번역이 있으면 보여줄 준비가 끝난 아이템이다.
function visibleItems(type: ItemType) {
  return db.orm.public.Place.where({ type, isHidden: false }).where((place) =>
    place.translations.some((translation) => translation.language.eq(LANGUAGE)),
  );
}

function toItemPage(
  rows: (CardRow & { translations: { name: string }[] })[],
  totalCount: number,
  { page, pageSize }: PageArgs,
  today: string,
): ItemPage {
  return {
    // 번역은 visibleItems에서 확인했고, 언어마다 한 줄만 있다.
    items: rows.map((row) => toItem(row, row.translations[0], today)),
    page,
    totalPages: Math.ceil(totalCount / pageSize),
    totalCount,
  };
}

function toItem(row: CardRow, { name }: { name: string }, today: string): Item {
  const isFestival = row.type === 'FESTIVAL';
  const { startDate, endDate } = row;
  return {
    id: row.id,
    type: isFestival ? ItemType.FESTIVAL : ItemType.ATTRACTION,
    name,
    nameKo: row.nameKo,
    region: regionLabel(row.regionCode),
    imageUrl: row.imageUrl,
    startDate,
    endDate,
    status:
      isFestival && startDate && endDate
        ? festivalStatus(startDate, endDate, today)
        : null,
    category: isFestival ? null : categoryLabel(row.category1),
  };
}
