# API 코드 작성

## 파일 역할

리졸버는 GraphQL 진입점이다. 클래스에 `@Resolver()`를 붙이고, 모듈의 `providers`에 등록한다. 메서드에는 `@Query()`나 `@Mutation()`을 붙인다.

서비스는 업무 로직이다. 클래스에 `@Injectable()`을 붙이고, 모듈의 `providers`에 등록한다.

## 의존성 주입

생성자로 받는 클래스는 `@Inject(클래스)`를 붙인다. 타입만 적는 방식은 쓰지 않는다.

```ts
constructor(
  @Inject(UsersService) private readonly usersService: UsersService,
) {}
```

주입에 쓰는 클래스는 값으로 import한다. `import type`은 실행 코드에서 지워져서 `@Inject`에 넘길 값이 없다.

```ts
import { UsersService } from './users.service.js';
```

이 프로젝트의 상대 경로는 `.js`로 끝낸다. TypeScript 소스 파일도 마찬가지다.

## 모듈

기능마다 모듈을 만든다. 리졸버와 서비스를 `providers`에 넣는다. 다른 모듈에서 쓰려면 `exports`에 넣고, `AppModule`의 `imports`에 기능 모듈을 등록한다.

```ts
@Module({
  providers: [ItemsResolver, ItemsService],
})
export class PlacesModule {}
```

전역 prefix가 `api`이므로 GraphQL 주소는 `/api/graphql`이다.

## 로그인한 회원만 쓰는 기능

`#guards`의 `LoginGuard`를 붙이고, 회원은 `@LoginUser()`로 받는다. 비회원이면 `UNAUTHENTICATED`를 돌려준다. 쓰는 모듈의 `imports`에 `AuthModule`을 넣는다.

```ts
@Mutation(() => Comment)
@UseGuards(LoginGuard)
createComment(@LoginUser() user: User) {}
```

## 에러

기능 코드에서는 `#errors`의 `AppError`를 던진다. 코드의 뜻은 [아키텍처의 API 에러](../../docs/architecture.md#api-에러)를 따른다.

```ts
throw new AppError('NOT_FOUND');
throw new AppError('BAD_USER_INPUT', { details: { rating: ['이유'] } });
```

- `message`와 `details`는 응답에 그대로 담기므로 내부 정보를 넣지 않는다.
- 그 밖의 에러는 `INTERNAL_SERVER_ERROR`로 바뀌고, 자세한 내용은 서버 로그에만 남는다.
- 전역 검증 파이프는 GraphQL의 `@Args()`를 검증하지 않는다. `@Args()`에 스키마를 넘길 수 없기 때문이다. GraphQL 입력은 쓰는 곳에서 `common/parse-args.ts`의 `parseArgs`로 따로 검증한다.
