import { AppError } from '#errors';
import { festivalStatus } from '#src/places/festival-status.js';
import { categoryLabel, regionLabel } from '#src/places/item-labels.js';
import { ItemType } from '#src/places/item.model.js';
import { parsePageArgs } from '#src/places/page-args.js';
import { toVisitInfo } from '#src/places/visit-info.js';

describe('축제의 진행 상태', () => {
  const status = (today: string) =>
    festivalStatus('2026-12-24', '2026-12-26', today);

  test.each([
    ['2026-12-23', 'UPCOMING'],
    ['2026-12-24', 'ONGOING'],
    ['2026-12-26', 'ONGOING'],
    ['2026-12-27', 'ENDED'],
  ])('%s에는 %s다', (today, expected) => {
    expect(status(today)).toBe(expected);
  });
});

describe('지역과 분류의 영어 이름', () => {
  test('코드를 영어 이름으로 바꾼다', () => {
    expect(regionLabel('36110')).toBe('Sejong');
    expect(categoryLabel('HS')).toBe('History');
  });

  test('코드가 없거나 표에 없으면 null이다', () => {
    expect(regionLabel(null)).toBeNull();
    expect(regionLabel('99')).toBeNull();
    expect(categoryLabel(null)).toBeNull();
    expect(categoryLabel('SH')).toBeNull();
  });
});

describe('방문 정보', () => {
  const visitInfo = {
    contact: 'contact',
    parking: 'parking',
    fee: 'fee',
    closedDays: 'closedDays',
    hours: 'hours',
    venue: 'venue',
  };

  test.each([
    [ItemType.FESTIVAL, ['venue', 'hours', 'fee', 'contact']],
    [ItemType.ATTRACTION, ['hours', 'closedDays', 'fee', 'parking', 'contact']],
  ])('%s의 항목만 정해진 순서로 보여준다', (type, expected) => {
    expect(toVisitInfo(type, visitInfo).map(({ text }) => text)).toEqual(
      expected,
    );
  });

  test('비어 있는 항목은 넣지 않는다', () => {
    expect(
      toVisitInfo(ItemType.ATTRACTION, {
        hours: ' 09:00–18:00 ',
        closedDays: null,
        fee: '',
        parking: '  ',
      }),
    ).toEqual([{ label: 'Hours', text: '09:00–18:00' }]);
    expect(toVisitInfo(ItemType.FESTIVAL, null)).toEqual([]);
  });
});

describe('페이지 값 검사', () => {
  test.each([
    { page: 1, pageSize: 1 },
    { page: 999, pageSize: 24 },
  ])('범위 안의 값은 그대로 쓴다: %o', (args) => {
    expect(parsePageArgs(args)).toEqual(args);
  });

  test.each([
    [{ page: 0, pageSize: 24 }, ['page']],
    [{ page: -1, pageSize: 24 }, ['page']],
    [{ page: 1, pageSize: 0 }, ['pageSize']],
    [{ page: 1, pageSize: 25 }, ['pageSize']],
    [{ page: 0, pageSize: 25 }, ['page', 'pageSize']],
  ])('벗어나면 문제가 된 항목을 알린다: %o', (args, fields) => {
    let error: unknown;
    try {
      parsePageArgs(args);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeInstanceOf(AppError);
    const { code, details } = error as AppError;
    expect(code).toBe('BAD_USER_INPUT');
    expect(Object.keys(details as object)).toEqual(fields);
  });
});
