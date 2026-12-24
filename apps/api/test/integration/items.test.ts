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

  describe('검색', () => {
    async function saveNamed(
      id: number,
      place: Omit<PlaceInput, 'id'>,
      translation: { name: string; address?: string },
      language = 'en',
    ) {
      await savePlace({ id, ...place }, { isTranslated: false });
      await PlaceTranslation.create({
        placeId: id,
        language,
        sourceHash: 'a1b2',
        ...translation,
      });
    }

    const search = async (text: string) =>
      ids(await service.listAttractions({ ...FIRST_PAGE, search: text }));

    test.each([
      ['영어 이름', 'Gyeongbokgung', [1]],
      ['영어 주소', 'Sajik-ro', [1]],
      ['한글 이름', '경복궁', [1]],
      ['한글 주소', '사직로', [1]],
      ['대소문자가 다른 검색어', 'gYEONGBOKGUNG', [1]],
      ['표기가 조금 다른 여러 단어', 'Gyeongbok Palace', [1]],
      ['순서가 다른 여러 단어', 'palace  gyeongbok', [1]],
      ['이름과 주소에 나뉘어 있는 단어', 'Palace Jongno-gu', [1, 2]],
      ['영어와 한글을 섞은 검색어', '종로구 changdeok', [2]],
      ['한 단어라도 없는 검색어', 'Gyeongbok Busan', []],
      ['서로 다른 아이템에 있는 단어', 'Gyeongbokgung Changdeokgung', []],
      ['빈 검색어', '', [1, 2, 3]],
    ])('%s로 찾는다: %s', async (_name, text, expected) => {
      await saveNamed(
        1,
        { nameKo: '경복궁', addressKo: '서울특별시 종로구 사직로 161' },
        {
          name: 'Gyeongbokgung Palace',
          address: '161 Sajik-ro, Jongno-gu, Seoul',
        },
      );
      await saveNamed(
        2,
        { nameKo: '창덕궁', addressKo: '서울특별시 종로구 율곡로 99' },
        {
          name: 'Changdeokgung Palace',
          address: '99 Yulgok-ro, Jongno-gu, Seoul',
        },
      );
      // 주소가 없는 아이템
      await saveNamed(3, { nameKo: '해변' }, { name: 'Beach' });

      expect(await search(text)).toEqual(expected);
    });

    test.each([
      ['%', [1]],
      ['100%', [1]],
      ['_', [2]],
      ['a_b', [2]],
      ['\\', [3]],
      ["'", [4]],
    ])('기호를 글자 그대로 찾는다: %s', async (text, expected) => {
      await saveNamed(1, {}, { name: '100% Farm' });
      await saveNamed(2, {}, { name: 'a_b House' });
      await saveNamed(3, {}, { name: 'a\\b House' });
      await saveNamed(4, {}, { name: "King's Garden" });
      await saveNamed(5, {}, { name: 'acb 100 House' });

      expect(await search(text)).toEqual(expected);
    });

    test('번역 전이거나 숨긴 아이템, 다른 종류의 장소는 찾지 않는다', async () => {
      const nameKo = '경복궁';
      await savePlace({ id: 1, nameKo }, { isTranslated: false });
      await savePlace({ id: 2, nameKo, isHidden: true });
      await savePlace({ id: 3, nameKo, type: 'RESTAURANT' });
      await saveNamed(4, { nameKo }, { name: 'Gyeongbokgung' }, 'ja');
      await savePlace({ id: 5, nameKo });
      // 영어가 아닌 번역의 이름으로는 찾지 않는다.
      await PlaceTranslation.create({
        placeId: 5,
        language: 'ja',
        name: 'Keifukukyu',
        sourceHash: 'a1b2',
      });

      expect(await search('경복궁')).toEqual([5]);
      expect(await search('Keifukukyu')).toEqual([]);
    });

    test('축제도 같은 방법으로 찾고, 끝난 축제는 없다', async () => {
      const festival = { type: 'FESTIVAL', nameKo: '빛축제' } as const;
      const dates = { startDate: TODAY, endDate: TODAY };
      await saveNamed(1, { ...festival, ...dates }, { name: 'Light Festival' });
      await saveNamed(
        2,
        { ...festival, startDate: '2026-12-01', endDate: '2026-12-23' },
        { name: 'Light Festival' },
      );
      await saveNamed(3, { type: 'FESTIVAL', ...dates }, { name: 'Ice Show' });

      for (const text of ['light', '빛축제']) {
        const found = await service.listFestivals(
          { ...FIRST_PAGE, search: text },
          TODAY,
        );
        expect(ids(found)).toEqual([1]);
        expect(found.totalCount).toBe(1);
      }
    });

    test('건수와 페이지도 찾은 것만 센다', async () => {
      for (const id of [1, 2, 3]) {
        await saveNamed(id, {}, { name: `Palace ${id}` });
      }
      await saveNamed(4, {}, { name: 'Beach' });

      expect(
        await service.listAttractions({
          page: 2,
          pageSize: 2,
          search: 'palace',
        }),
      ).toMatchObject({ items: [{ id: 3 }], totalPages: 2, totalCount: 3 });
    });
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

    test('검색어의 앞뒤 공백을 빼고 두 목록에서 찾는다', async () => {
      await savePlace({ id: 1, nameKo: '경복궁' });
      await savePlace({ id: 2 });
      await savePlace({
        id: 3,
        type: 'FESTIVAL',
        nameKo: '경복궁 축제',
        startDate: '2026-12-01',
        endDate: '2999-12-31',
      });

      expect(
        await send(
          '{ attractions(search: " 경복궁 ") { items { id } } festivals(search: " 경복궁 ") { items { id } } }',
        ),
      ).toEqual({
        data: {
          attractions: { items: [{ id: 1 }] },
          festivals: { items: [{ id: 3 }] },
        },
      });
    });

    test.each(['festivals', 'attractions'])(
      '%s에 100자가 넘는 검색어를 보내면 BAD_USER_INPUT이다',
      async (name) => {
        const { errors } = await send(
          `{ ${name}(search: "${'a'.repeat(101)}") { page } }`,
        );
        expect(errors).toHaveLength(1);
        expect(errors[0].extensions).toEqual({
          code: 'BAD_USER_INPUT',
          details: { search: [expect.any(String)] },
        });
      },
    );
  });
});
