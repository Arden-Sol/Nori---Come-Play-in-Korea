import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '#src/app.js';
import { AppModule } from '#src/app.module.js';
import { SessionService } from '#src/auth/session.service.js';
import { CommentsService } from '#src/comments/comments.service.js';
import { db, resetDb } from './test-db.js';

const { Place, PlaceTranslation, User, Comment } = db.orm.public;

const ATTRACTION = 1;
const UPCOMING = 2;
const ONGOING = 3;
const ENDED = 4;
const RESTAURANT = 5;
const HIDDEN = 6;
const UNTRANSLATED = 7;
const MISSING = 99;

const FIELDS =
  'id authorName rating content createdAt updatedAt isEdited' as const;
const CREATE = `mutation ($itemId: Int!, $rating: Int!, $content: String!) {
  createComment(itemId: $itemId, rating: $rating, content: $content) { ${FIELDS} }
}`;
const UPDATE = `mutation ($id: Int!, $rating: Int!, $content: String!) {
  updateComment(id: $id, rating: $rating, content: $content) { ${FIELDS} }
}`;
const DELETE = 'mutation ($id: Int!) { deleteComment(id: $id) }';

type PlaceInput = Partial<Parameters<typeof Place.create>[0]> & { id: number };

async function savePlace(values: PlaceInput) {
  await Place.create({
    type: 'ATTRACTION',
    nameKo: `장소 ${values.id}`,
    sourceModifiedAt: new Date('2026-12-01T00:00:00Z'),
    sourceHash: 'a1b2',
    ...values,
  });
  if (values.id === UNTRANSLATED) return;
  await PlaceTranslation.create({
    placeId: values.id,
    language: 'en',
    name: `Place ${values.id}`,
    sourceHash: 'a1b2',
  });
}

type Member = { id: number; token: string };

async function saveMember(name: string): Promise<Member> {
  const { id } = await User.create({
    googleSub: `google-${name}`,
    name,
    email: `${name}@example.com`,
  });
  const { token } = await new SessionService().create(id);
  return { id, token };
}

describe('댓글', () => {
  let app: INestApplication;
  let emma: Member;
  let liam: Member;

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
  });
  beforeEach(async () => {
    await resetDb();
    await savePlace({ id: ATTRACTION });
    emma = await saveMember('Emma');
    liam = await saveMember('Liam');
  });
  afterAll(async () => {
    await app.close();
    await db.close();
  });

  async function send(
    query: string,
    variables: Record<string, unknown>,
    member?: Member,
  ) {
    const req = request(app.getHttpServer()).post('/api/graphql');
    if (member) req.set('Cookie', `nori_session=${member.token}`);
    return (await req.send({ query, variables })).body;
  }

  async function expectError(
    code: string,
    query: string,
    variables: Record<string, unknown>,
    member?: Member,
  ) {
    const { errors } = await send(query, variables, member);
    expect(errors).toHaveLength(1);
    expect(errors[0].extensions.code).toBe(code);
    return errors[0].extensions;
  }

  const input = { itemId: ATTRACTION, rating: 4, content: 'Lovely place' };

  async function write(member: Member, values: Partial<typeof input> = {}) {
    const { data } = await send(CREATE, { ...input, ...values }, member);
    return data.createComment;
  }

  describe('쓰기', () => {
    test('관광지에 쓴 댓글을 저장하고 돌려준다', async () => {
      const comment = await write(emma, { content: '  Lovely\nplace  ' });

      const [saved] = await Comment.all();
      expect(saved).toMatchObject({
        userId: emma.id,
        placeId: ATTRACTION,
        rating: 4,
        content: 'Lovely\nplace',
        editedAt: null,
      });
      const createdAt = saved.createdAt.toISOString();
      expect(comment).toEqual({
        id: saved.id,
        authorName: 'Emma',
        rating: 4,
        content: 'Lovely\nplace',
        createdAt,
        updatedAt: createdAt,
        isEdited: false,
      });
    });

    test('비회원은 UNAUTHENTICATED다', async () => {
      await expectError('UNAUTHENTICATED', CREATE, input);
      expect(await Comment.all()).toEqual([]);
    });

    test.each([
      ['별점 0', { rating: 0 }, 'rating'],
      ['별점 6', { rating: 6 }, 'rating'],
      ['빈 내용', { content: '' }, 'content'],
      ['공백뿐인 내용', { content: ' \n ' }, 'content'],
      ['1,001자', { content: 'a'.repeat(1001) }, 'content'],
      ['저장할 수 없는 문자', { content: 'a\0b' }, 'content'],
    ])('%s은 BAD_USER_INPUT이다', async (_name, values, field) => {
      const { details } = await expectError(
        'BAD_USER_INPUT',
        CREATE,
        { ...input, ...values },
        emma,
      );
      expect(Object.keys(details)).toEqual([field]);
      expect(await Comment.all()).toEqual([]);
    });

    // 자료형이 맞지 않으면 우리 코드보다 먼저 GraphQL이 거절한다.
    test.each([
      ['별점 4.5', { rating: 4.5 }],
      ['별점이 없음', { rating: undefined }],
      ['내용이 없음', { content: undefined }],
    ])('%s도 BAD_USER_INPUT이다', async (_name, values) => {
      await expectError(
        'BAD_USER_INPUT',
        CREATE,
        { ...input, ...values },
        emma,
      );
      expect(await Comment.all()).toEqual([]);
    });

    test('앞뒤 공백을 빼고 1,000자까지 저장한다', async () => {
      const content = 'a'.repeat(1000);
      expect(await write(emma, { content: ` ${content} ` })).toMatchObject({
        content,
      });
    });

    test.each([
      ['없는 아이템', MISSING],
      ['아이템이 아닌 음식점', RESTAURANT],
      ['숨김 처리된 아이템', HIDDEN],
      ['번역이 끝나지 않은 아이템', UNTRANSLATED],
    ])('%s은 NOT_FOUND다', async (_name, itemId) => {
      await savePlace({ id: RESTAURANT, type: 'RESTAURANT' });
      await savePlace({ id: HIDDEN, isHidden: true });
      await savePlace({ id: UNTRANSLATED });
      await expectError('NOT_FOUND', CREATE, { ...input, itemId }, emma);
      expect(await Comment.all()).toEqual([]);
    });

    test('시작하지 않은 축제에는 쓸 수 없고, 진행 중이거나 끝난 축제에는 쓴다', async () => {
      const save = (id: number, startDate: string, endDate: string) =>
        savePlace({ id, type: 'FESTIVAL', startDate, endDate });
      await save(UPCOMING, '2999-01-01', '2999-01-02');
      await save(ONGOING, '2000-01-01', '2999-01-02');
      await save(ENDED, '2000-01-01', '2000-01-02');

      await expectError(
        'BAD_USER_INPUT',
        CREATE,
        { ...input, itemId: UPCOMING },
        emma,
      );
      await write(emma, { itemId: ONGOING });
      await write(emma, { itemId: ENDED });

      const saved = await Comment.all();
      expect(saved.map(({ placeId }) => placeId).toSorted()).toEqual([
        ONGOING,
        ENDED,
      ]);
    });

    test('축제가 시작하는 날부터 쓸 수 있다', async () => {
      const service = app.get(CommentsService);
      const args = { ...input, itemId: UPCOMING };
      await savePlace({
        id: UPCOMING,
        type: 'FESTIVAL',
        startDate: '2027-01-02',
        endDate: '2027-01-03',
      });
      await expect(
        service.create(emma.id, args, '2027-01-01'),
      ).rejects.toMatchObject({ code: 'BAD_USER_INPUT' });
      await service.create(emma.id, args, '2027-01-02');
      expect(await Comment.all()).toHaveLength(1);
    });

    test('같은 아이템에 한 번 더 쓰면 CONFLICT이고 처음 댓글이 남는다', async () => {
      await write(emma);
      await expectError('CONFLICT', CREATE, { ...input, rating: 1 }, emma);
      expect(await Comment.all()).toMatchObject([{ rating: 4 }]);
    });

    test('동시에 두 번 보내도 하나만 저장한다', async () => {
      const results = await Promise.all([
        send(CREATE, input, emma),
        send(CREATE, input, emma),
      ]);
      const codes = results.map(({ errors }) => errors?.[0].extensions.code);
      expect(codes.toSorted()).toEqual(['CONFLICT', undefined]);
      expect(await Comment.all()).toHaveLength(1);
    });

    test('다른 회원은 같은 아이템에 쓸 수 있다', async () => {
      await write(emma);
      await write(liam);
      expect(await Comment.all()).toHaveLength(2);
    });
  });

  describe('고치기', () => {
    const change = { rating: 2, content: ' Too crowded ' };

    test('별점과 내용을 바꾸고 고쳤다고 표시한다', async () => {
      const before = await write(emma);
      const { data } = await send(UPDATE, { id: before.id, ...change }, emma);

      const [saved] = await Comment.all();
      expect(saved.editedAt).not.toBeNull();
      expect(data.updateComment).toEqual({
        ...before,
        rating: 2,
        content: 'Too crowded',
        updatedAt: saved.editedAt!.toISOString(),
        isEdited: true,
      });
    });

    test.each<[string, () => Member | undefined]>([
      ['UNAUTHENTICATED', () => undefined],
      ['FORBIDDEN', () => liam],
    ])('쓴 회원이 아니면 %s이고 바뀌지 않는다', async (code, member) => {
      const { id } = await write(emma);
      await expectError(code, UPDATE, { id, ...change }, member());
      expect(await Comment.all()).toMatchObject([
        { rating: 4, content: 'Lovely place', editedAt: null },
      ]);
    });

    test('잘못된 값은 BAD_USER_INPUT이고 바뀌지 않는다', async () => {
      const { id } = await write(emma);
      const { details } = await expectError(
        'BAD_USER_INPUT',
        UPDATE,
        { id, rating: 6, content: ' ' },
        emma,
      );
      expect(Object.keys(details).toSorted()).toEqual(['content', 'rating']);
      expect(await Comment.all()).toMatchObject([{ rating: 4 }]);
    });

    test('없는 댓글은 NOT_FOUND다', async () => {
      await expectError('NOT_FOUND', UPDATE, { id: MISSING, ...change }, emma);
    });
  });

  describe('지우기', () => {
    test('지운 댓글의 id를 돌려주고 다시 쓸 수 있다', async () => {
      const { id } = await write(emma);
      expect(await send(DELETE, { id }, emma)).toEqual({
        data: { deleteComment: id },
      });
      expect(await Comment.all()).toEqual([]);

      await write(emma);
      expect(await Comment.all()).toHaveLength(1);
    });

    test.each<[string, () => Member | undefined]>([
      ['UNAUTHENTICATED', () => undefined],
      ['FORBIDDEN', () => liam],
    ])('쓴 회원이 아니면 %s이고 남아 있다', async (code, member) => {
      const { id } = await write(emma);
      await expectError(code, DELETE, { id }, member());
      expect(await Comment.all()).toHaveLength(1);
    });

    test('이미 지운 댓글은 NOT_FOUND다', async () => {
      const { id } = await write(emma);
      await send(DELETE, { id }, emma);
      await expectError('NOT_FOUND', DELETE, { id }, emma);
    });
  });
});
