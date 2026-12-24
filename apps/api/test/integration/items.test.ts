import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '#src/app.js';
import { AppModule } from '#src/app.module.js';
import { ItemsService } from '#src/places/items.service.js';
import { db, resetDb } from './test-db.js';

const { Place, PlaceImage, PlaceTranslation } = db.orm.public;

const TODAY = '2026-12-24';
const FIRST_PAGE = { page: 1, pageSize: 24 };

type PlaceInput = Partial<Parameters<typeof Place.create>[0]> & { id: number };

async function savePlace(
  { id, ...values }: PlaceInput,
  { isTranslated = true } = {},
) {
  await Place.create({
    id,
    type: 'ATTRACTION',
    nameKo: `장소 ${id}`,
    sourceModifiedAt: new Date('2026-12-01T00:00:00Z'),
    sourceHash: 'a1b2',
    ...values,
  });
  if (isTranslated) {
    await PlaceTranslation.create({
      placeId: id,
      language: 'en',
      name: `Place ${id}`,
      sourceHash: 'a1b2',
    });
  }
}

const saveFestival = (
  id: number,
  startDate: string,
  endDate: string,
  options?: { isTranslated: boolean },
) => savePlace({ id, type: 'FESTIVAL', startDate, endDate }, options);

const ids = ({ items }: { items: { id: number }[] }) =>
  items.map(({ id }) => id);

describe('아이템 목록과 상세', () => {
  const service = new ItemsService();

  beforeEach(resetDb);
  afterAll(() => db.close());

  test('축제는 진행 중을 종료일순으로, 그다음 예정을 시작일순으로 보여준다', async () => {
    await saveFestival(1, '2027-02-01', '2027-02-02');
    await saveFestival(2, '2026-12-01', '2027-03-01');
    // 예정된 축제는 종료일이 아니라 시작일을 본다.
    await saveFestival(3, '2026-12-25', '2027-12-31');
    await saveFestival(4, '2026-12-20', '2026-12-31');

    const result = await service.listFestivals(FIRST_PAGE, TODAY);

    expect(ids(result)).toEqual([4, 2, 3, 1]);
    expect(result.items.map(({ status }) => status)).toEqual([
      'ONGOING',
      'ONGOING',
      'UPCOMING',
      'UPCOMING',
    ]);
  });

  test('오늘 시작하거나 오늘 끝나는 축제는 진행 중이고, 어제 끝난 축제는 없다', async () => {
    await saveFestival(1, '2026-12-01', '2026-12-23');
    await saveFestival(2, '2026-12-01', TODAY);
    await saveFestival(3, TODAY, '2026-12-30');

    const result = await service.listFestivals(FIRST_PAGE, TODAY);

    expect(ids(result)).toEqual([2, 3]);
    expect(result.items.every(({ status }) => status === 'ONGOING')).toBe(true);
    expect(result.totalCount).toBe(2);
  });

  test('관광지는 최근 수정순으로 보여준다', async () => {
    await savePlace({ id: 1, sourceModifiedAt: new Date('2026-12-02') });
    await savePlace({ id: 2, sourceModifiedAt: new Date('2026-12-03') });
    await savePlace({ id: 3, sourceModifiedAt: new Date('2026-12-01') });

    expect(ids(await service.listAttractions(FIRST_PAGE))).toEqual([2, 1, 3]);
  });

  test('번역 전이거나 숨긴 아이템, 다른 종류의 장소는 없다', async () => {
    await savePlace({ id: 1 });
    await savePlace({ id: 2 }, { isTranslated: false });
    await savePlace({ id: 3, isHidden: true });
    await savePlace({ id: 4, type: 'RESTAURANT' });
    // 영어가 아닌 번역만 있는 관광지
    await savePlace({ id: 5 }, { isTranslated: false });
    await PlaceTranslation.create({
      placeId: 5,
      language: 'ja',
      name: '場所',
      sourceHash: 'a1b2',
    });
    await saveFestival(11, TODAY, TODAY);
    await saveFestival(12, TODAY, TODAY, { isTranslated: false });
    await savePlace({
      id: 13,
      type: 'FESTIVAL',
      startDate: TODAY,
      endDate: TODAY,
      isHidden: true,
    });

    const attractions = await service.listAttractions(FIRST_PAGE);
    expect(ids(attractions)).toEqual([1]);
    expect(attractions.totalCount).toBe(1);
    const festivals = await service.listFestivals(FIRST_PAGE, TODAY);
    expect(ids(festivals)).toEqual([11]);
    expect(festivals.totalCount).toBe(1);
  });

  test('카드에 필요한 정보를 영어 이름으로 바꾸어 담는다', async () => {
    await savePlace({
      id: 1,
      nameKo: '경복궁',
      regionCode: '11',
      category1: 'HS',
      imageUrl: 'https://example.com/1.jpg',
    });
    await savePlace({ id: 2, regionCode: '99', category1: 'SH' });
    await savePlace({
      id: 3,
      type: 'FESTIVAL',
      category1: 'EV',
      startDate: TODAY,
      endDate: '2026-12-26',
    });

    const attractions = await service.listAttractions(FIRST_PAGE);
    expect(attractions.items).toEqual([
      {
        id: 1,
        type: 'ATTRACTION',
        name: 'Place 1',
        nameKo: '경복궁',
        address: null,
        region: 'Seoul',
        imageUrl: 'https://example.com/1.jpg',
        images: [],
        startDate: null,
        endDate: null,
        status: null,
        category: 'History',
        description: null,
        visitInfo: [],
        homepageUrl: null,
      },
      expect.objectContaining({ id: 2, region: null, category: null }),
    ]);
    const festivals = await service.listFestivals(FIRST_PAGE, TODAY);
    expect(festivals.items).toEqual([
      expect.objectContaining({
        id: 3,
        type: 'FESTIVAL',
        startDate: TODAY,
        endDate: '2026-12-26',
        category: null,
      }),
    ]);
  });

  test('기준이 같으면 콘텐츠 ID순이고, 페이지를 넘겨도 겹치거나 빠지지 않는다', async () => {
    // 저장한 순서가 우연히 맞지 않게 거꾸로 저장한다.
    for (const id of [5, 4, 3, 2, 1]) {
      await savePlace({ id });
      await saveFestival(id + 10, TODAY, '2026-12-30');
    }

    const listAll = async (list: (page: number) => Promise<unknown>) =>
      Promise.all([1, 2, 3, 4].map(list));
    const attractions = await listAll((page) =>
      service.listAttractions({ page, pageSize: 2 }),
    );
    expect(attractions).toMatchObject([
      { items: [{ id: 1 }, { id: 2 }], page: 1, totalPages: 3, totalCount: 5 },
      { items: [{ id: 3 }, { id: 4 }], page: 2, totalPages: 3, totalCount: 5 },
      { items: [{ id: 5 }], page: 3, totalPages: 3, totalCount: 5 },
      { items: [], page: 4, totalPages: 3, totalCount: 5 },
    ]);
    const festivals = await listAll((page) =>
      service.listFestivals({ page, pageSize: 2 }, TODAY),
    );
    expect(festivals).toMatchObject([
      { items: [{ id: 11 }, { id: 12 }] },
      { items: [{ id: 13 }, { id: 14 }] },
      { items: [{ id: 15 }] },
      { items: [] },
    ]);
  });

  test('상세에는 영어로 번역한 내용과 추가 사진을 순서대로 담는다', async () => {
    const imageUrl = 'https://example.com/main.jpg';
    await savePlace(
      {
        id: 1,
        type: 'FESTIVAL',
        nameKo: '빛축제',
        addressKo: '서울',
        descriptionKo: '한글 설명',
        visitInfoKo: { fee: '무료', hours: '종일' },
        homepageUrl: 'https://example.com',
        regionCode: '11',
        imageUrl,
        startDate: TODAY,
        endDate: TODAY,
      },
      { isTranslated: false },
    );
    await PlaceTranslation.create({
      placeId: 1,
      language: 'en',
      name: 'Light Festival',
      address: 'Seoul',
      description: 'English description',
      visitInfo: { fee: 'Free', hours: null },
      sourceHash: 'a1b2',
    });
    const images = [
      'https://example.com/2.jpg',
      imageUrl,
      'https://a.kr/1.jpg',
    ];
    for (const [index, url] of images.entries()) {
      await PlaceImage.create({ placeId: 1, url, sortOrder: 2 - index });
    }

    expect(await service.getItem(1, TODAY)).toEqual({
      id: 1,
      type: 'FESTIVAL',
      name: 'Light Festival',
      nameKo: '빛축제',
      address: 'Seoul',
      region: 'Seoul',
      imageUrl,
      images: ['https://a.kr/1.jpg', 'https://example.com/2.jpg'],
      startDate: TODAY,
      endDate: TODAY,
      status: 'ONGOING',
      category: null,
      description: 'English description',
      visitInfo: [{ label: 'Admission', text: 'Free' }],
      homepageUrl: 'https://example.com',
    });
  });

  test('목록에 없는 끝난 축제도 상세는 볼 수 있다', async () => {
    await saveFestival(1, '2026-12-01', '2026-12-23');

    expect(await service.getItem(1, TODAY)).toMatchObject({ status: 'ENDED' });
  });

  describe('GraphQL', () => {
    let app: INestApplication;

    beforeAll(async () => {
      const module = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();
      app = module.createNestApplication();
      configureApp(app);
      await app.init();
    });
    afterAll(() => app.close());

    async function send(query: string) {
      const res = await request(app.getHttpServer())
        .post('/api/graphql')
        .send({ query });
      return res.body;
    }

    test('값을 넣지 않으면 첫 페이지를 24개까지 돌려준다', async () => {
      for (let id = 1; id <= 25; id += 1) await savePlace({ id });

      const { data, errors } = await send(
        '{ attractions { items { id } page totalPages totalCount } festivals { items { id } page totalPages totalCount } }',
      );

      expect(errors).toBeUndefined();
      expect(data.attractions.items).toHaveLength(24);
      expect(data.attractions).toMatchObject({
        page: 1,
        totalPages: 2,
        totalCount: 25,
      });
      expect(data.festivals).toEqual({
        items: [],
        page: 1,
        totalPages: 0,
        totalCount: 0,
      });
    });

    test('상세를 돌려준다', async () => {
      await savePlace({ id: 1 });

      expect(
        await send('{ item(id: 1) { name visitInfo { label text } } }'),
      ).toEqual({ data: { item: { name: 'Place 1', visitInfo: [] } } });
    });

    test('없거나, 번역 전이거나, 숨겼거나, 아이템이 아니면 NOT_FOUND다', async () => {
      await savePlace({ id: 1 }, { isTranslated: false });
      await savePlace({ id: 2, isHidden: true });
      await savePlace({ id: 3, type: 'RESTAURANT' });

      for (const id of [1, 2, 3, 999]) {
        const { errors } = await send(`{ item(id: ${id}) { id } }`);
        expect(errors).toHaveLength(1);
        expect(errors[0].extensions).toEqual({ code: 'NOT_FOUND' });
      }
    });

    test.each(['festivals', 'attractions'])(
      '%s에 범위를 벗어난 값을 보내면 문제가 된 항목을 알린다',
      async (name) => {
        const { errors } = await send(
          `{ ${name}(page: 0, pageSize: 25) { page } }`,
        );
        expect(errors).toHaveLength(1);
        expect(errors[0].extensions).toEqual({
          code: 'BAD_USER_INPUT',
          details: {
            page: [expect.any(String)],
            pageSize: [expect.any(String)],
          },
        });
      },
    );
  });
});
