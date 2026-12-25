import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '#src/app.js';
import { AppModule } from '#src/app.module.js';
import { SessionService } from '#src/auth/session.service.js';
import { db, resetDb } from './test-db.js';

const { Place, PlaceTranslation, User, Comment, ItemLike, CommentLike } =
  db.orm.public;

const ATTRACTION = 1;
const OTHER = 2;
const FESTIVAL = 3;

const LIKES = 'likeCount isLiked' as const;
const NOT_LIKED = { likeCount: 0, isLiked: false };

type PlaceInput = Partial<Parameters<typeof Place.create>[0]> & { id: number };

async function savePlace(values: PlaceInput, { isTranslated = true } = {}) {
  await Place.create({
    type: 'ATTRACTION',
    nameKo: `장소 ${values.id}`,
    sourceModifiedAt: new Date('2026-12-01T00:00:00Z'),
    sourceHash: 'a1b2',
    ...values,
  });
  if (!isTranslated) return;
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

async function saveComment(userId: number, placeId = ATTRACTION) {
  const { id } = await Comment.create({
    userId,
    placeId,
    rating: 5,
    content: 'Great!',
  });
  return id;
}

// Prisma가 쓰는 pg에서 DB로 보낸 쿼리를 센다.
function countQueries() {
  const prisma = fileURLToPath(
    import.meta.resolve('@prisma/orm-postgres/runtime'),
  );
  const { Client } = createRequire(prisma)('pg') as {
    Client: { prototype: { query: (...args: unknown[]) => unknown } };
  };
  return vi.spyOn(Client.prototype, 'query');
}

describe('좋아요', () => {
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
  afterEach(() => vi.restoreAllMocks());
  afterAll(async () => {
    await app.close();
    await db.close();
  });

  async function send(
    query: string,
    variables: Record<string, unknown> = {},
    member?: Member,
  ) {
    const req = request(app.getHttpServer()).post('/api/graphql');
    if (member) req.set('Cookie', `nori_session=${member.token}`);
    return (await req.send({ query, variables })).body;
  }

  describe('좋아요 수와 내가 눌렀는지', () => {
    const LISTS = `{
      item(id: ${ATTRACTION}) { ${LIKES} }
      attractions(sort: NAME) { items { id ${LIKES} } }
      festivals { items { id ${LIKES} } }
      comments(itemId: ${ATTRACTION}) { comments { id ${LIKES} } }
    }`;

    test.each<[string, () => Member | undefined, boolean]>([
      ['비회원', () => undefined, false],
      ['누른 회원', () => emma, true],
      ['누르지 않은 회원', () => liam, false],
    ])(
      '%s에게 아이템과 댓글마다 따로 돌려준다',
      async (_name, member, isLiked) => {
        await savePlace({ id: OTHER });
        await savePlace({
          id: FESTIVAL,
          type: 'FESTIVAL',
          startDate: '2000-01-01',
          endDate: '2999-01-01',
        });
        const noah = await saveMember('Noah');
        const olivia = await saveMember('Olivia');
        const first = await saveComment(noah.id);
        const second = await saveComment(olivia.id);
        for (const { id: userId } of [emma, noah]) {
          await ItemLike.create({ userId, placeId: ATTRACTION });
        }
        await ItemLike.create({ userId: emma.id, placeId: FESTIVAL });
        for (const { id: userId } of [emma, olivia]) {
          await CommentLike.create({ userId, commentId: first });
        }

        const { data } = await send(LISTS, {}, member());

        expect(data.item).toEqual({ likeCount: 2, isLiked });
        expect(data.attractions.items).toEqual([
          { id: ATTRACTION, likeCount: 2, isLiked },
          { id: OTHER, ...NOT_LIKED },
        ]);
        expect(data.festivals.items).toEqual([
          { id: FESTIVAL, likeCount: 1, isLiked },
        ]);
        expect(data.comments.comments).toEqual([
          { id: second, ...NOT_LIKED },
          { id: first, likeCount: 2, isLiked },
        ]);
      },
    );

    test('자신의 댓글을 보거나 고쳐도 받은 좋아요 수가 나온다', async () => {
      const commentId = await saveComment(emma.id);
      await CommentLike.create({ userId: liam.id, commentId });
      const likes = { likeCount: 1, isLiked: false };

      const mine = await send(
        `{ myComment(itemId: ${ATTRACTION}) { ${LIKES} } }`,
        {},
        emma,
      );
      expect(mine.data.myComment).toEqual(likes);
      const updated = await send(
        `mutation { updateComment(id: ${commentId}, rating: 1, content: "a") { ${LIKES} } }`,
        {},
        emma,
      );
      expect(updated.data.updateComment).toEqual(likes);
    });

    test('아이템과 댓글이 많아져도 쿼리 수가 늘지 않는다', async () => {
      const writer = await saveMember('Writer 0');
      await saveComment(writer.id);
      const queries = countQueries();
      await send(LISTS, {}, emma);
      const countForOne = queries.mock.calls.length;
      expect(countForOne).toBeGreaterThan(0);

      for (let index = 1; index < 10; index += 1) {
        await savePlace({ id: 100 + index });
        const { id } = await saveMember(`Writer ${index}`);
        await saveComment(id);
      }
      queries.mockClear();
      const { data } = await send(LISTS, {}, emma);

      expect(data.attractions.items).toHaveLength(10);
      expect(data.comments.comments).toHaveLength(10);
      expect(queries.mock.calls.length).toBe(countForOne);
    });
  });
});
