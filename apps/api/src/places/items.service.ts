import { Injectable } from '@nestjs/common';
import { and, or } from '@prisma/orm-postgres/orm-client';
import { db } from '#prisma/db.js';
import { AppError } from '#errors';
import { koreanDate } from '../sync/korean-date.js';
import { festivalStatus } from './festival-status.js';
import { categoryLabel, regionLabel } from './item-labels.js';
import { type Item, type ItemPage, ItemType } from './item.model.js';
import type { ListArgs } from './list-args.js';
import type { PageArgs } from './page-args.js';
import { toVisitInfo } from './visit-info.js';

const LANGUAGE = 'en';

@Injectable()
export class ItemsService {
  // 진행 중인 축제를 종료일이 가까운 순으로, 그다음 예정된 축제를 시작일이 가까운 순으로 돌려준다.
  listFestivals(args: ListArgs, today = koreanDate()): Promise<ItemPage> {
    const festivals = searchItems([ItemType.FESTIVAL], args.search)
      .where((place) => place.endDate.gte(today))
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
      ]);
    return findPage(festivals, args, today);
  }

  // 최근에 수정된 관광지부터 돌려준다.
  listAttractions(args: ListArgs, today = koreanDate()): Promise<ItemPage> {
    const attractions = searchItems([ItemType.ATTRACTION], args.search).orderBy(
      [(place) => place.sourceModifiedAt.desc(), (place) => place.id.asc()],
    );
    return findPage(attractions, args, today);
  }

  // 끝난 축제도 주소로 열 수 있다.
  async getItem(id: number, today = koreanDate()): Promise<Item> {
    const row = await selectItem(
      visibleItems([ItemType.FESTIVAL, ItemType.ATTRACTION]).where({ id }),
    ).first();
    if (!row) throw new AppError('NOT_FOUND');
    return toItem(row, today);
  }
}

type Places = ReturnType<typeof visibleItems>;
type ItemRow = NonNullable<
  Awaited<ReturnType<ReturnType<typeof selectItem>['first']>>
>;

// 영어 번역이 있으면 보여줄 준비가 끝난 아이템이다.
function visibleItems(types: ItemType[]) {
  return db.orm.public.Place.where({ isHidden: false })
    .where((place) => place.type.in(types))
    .where((place) =>
      place.translations.some((translation) =>
        translation.language.eq(LANGUAGE),
      ),
    );
}

// 띄어쓰기로 나눈 모든 단어가 이름이나 주소에 들어 있는 아이템만 남긴다.
function searchItems(types: ItemType[], search?: string | null): Places {
  const words = search?.split(/\s+/).filter(Boolean) ?? [];
  return words.reduce((places, word) => {
    const pattern = containsPattern(word);
    return places.where((place) =>
      or(
        place.nameKo.ilike(pattern),
        place.addressKo.ilike(pattern),
        place.translations.some((translation) =>
          and(
            translation.language.eq(LANGUAGE),
            or(
              translation.name.ilike(pattern),
              translation.address.ilike(pattern),
            ),
          ),
        ),
      ),
    );
  }, visibleItems(types));
}

// LIKE에서 특별한 뜻이 있는 기호를 글자 그대로 찾게 한다.
function containsPattern(word: string): string {
  return `%${word.replace(/[\\%_]/g, '\\$&')}%`;
}

function selectItem(places: Places) {
  return places
    .select(
      'id',
      'type',
      'nameKo',
      'regionCode',
      'category1',
      'imageUrl',
      'startDate',
      'endDate',
      'homepageUrl',
    )
    .include('translations', (translations) =>
      translations
        .where({ language: LANGUAGE })
        .select('name', 'address', 'description', 'visitInfo'),
    )
    .include('images', (images) =>
      images.select('url').orderBy((image) => image.sortOrder.asc()),
    );
}

async function findPage(
  places: Places,
  { page, pageSize }: PageArgs,
  today: string,
): Promise<ItemPage> {
  const [rows, { totalCount }] = await Promise.all([
    selectItem(places.limit(pageSize).offset((page - 1) * pageSize)).all(),
    places.aggregate((aggregate) => ({ totalCount: aggregate.count() })),
  ]);
  return {
    items: rows.map((row) => toItem(row, today)),
    page,
    totalPages: Math.ceil(totalCount / pageSize),
    totalCount,
  };
}

function toItem(row: ItemRow, today: string): Item {
  const { id, nameKo, imageUrl, startDate, endDate, homepageUrl } = row;
  const type =
    row.type === 'FESTIVAL' ? ItemType.FESTIVAL : ItemType.ATTRACTION;
  // 번역이 있는 것은 visibleItems에서 확인했고, 언어마다 한 줄만 있다.
  const [{ name, address, description, visitInfo }] = row.translations;
  return {
    id,
    type,
    name,
    nameKo,
    address,
    region: regionLabel(row.regionCode),
    imageUrl,
    // 대표 사진이 추가 사진에도 들어 있으면 두 번 보이지 않게 뺀다.
    images: row.images.map(({ url }) => url).filter((url) => url !== imageUrl),
    startDate,
    endDate,
    status:
      startDate && endDate ? festivalStatus(startDate, endDate, today) : null,
    category:
      type === ItemType.ATTRACTION ? categoryLabel(row.category1) : null,
    description,
    // 번역할 때 항목 이름과 글로만 저장한다.
    visitInfo: toVisitInfo(
      type,
      visitInfo as Record<string, string | null> | null,
    ),
    homepageUrl,
  };
}
