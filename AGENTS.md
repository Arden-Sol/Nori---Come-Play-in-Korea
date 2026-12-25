# Nori 작업 안내

Nori는 외국인에게 한국의 축제와 관광지를 영어로 안내하는 웹 서비스다. 이 문서는 작업을 시작할 때 읽는 안내문이고, 자세한 내용은 아래 문서에 있다.

## 문서

| 문서                                   | 내용                                | 읽는 때                   |
| -------------------------------------- | ----------------------------------- | ------------------------- |
| [개요](docs/overview.md)               | 만드는 것, 만들지 않는 것, 용어     | 항상                      |
| [아키텍처](docs/architecture.md)       | DB, 데이터 갱신, 에러, 로그인, 폴더 | 설계하거나 코드를 고칠 때 |
| [DB 설계](docs/database.md)            | 테이블의 칸, 자료형, 연결           | DB를 만들거나 고칠 때     |
| [화면 디자인 기준](docs/ui-design.md)  | 색, 글자, 배치, 함께 쓰는 모양      | 화면을 만들거나 고칠 때   |
| [실행 환경](docs/environment.md)       | 실행하는 곳, 필요한 조건, 비밀 값   | 실행하거나 공개할 때      |
| [1차 작업](docs/tasks/mvp-1/README.md) | 1차 MVP의 순서와 상태               | 다음에 할 일을 찾을 때    |
| [2차 작업](docs/tasks/mvp-2/README.md) | 2차 MVP의 순서와 상태               | 1차 기능을 모두 만든 뒤   |
| [3차 작업](docs/tasks/mvp-3/README.md) | 3차 MVP의 순서와 상태               | 2차를 모두 끝낸 뒤        |
| `docs/designs/`                        | 기능별 설계                         | 해당 기능을 작업할 때     |
| [API 코드 작성](apps/api/README.md)    | 의존성 주입과 모듈 작성법           | API 코드를 고칠 때        |

## 작업 순서

1. 작업 목록에서 순서와 상태를 확인한다.
2. [설계 양식](docs/templates/design.md)으로 설계 문서를 쓰고, 사용자의 확인을 받아 확정한다.
3. [작업 양식](docs/templates/task.md)으로 작업 문서를 만든다.
4. 작업마다 어떻게 구현할지 먼저 보여주고, 사용자가 확정한 뒤에 코드를 쓴다.
5. 작업을 하나씩 구현하고 확인한 뒤 체크한다. 하나가 끝나면 결과를 알리고 멈춘다.
6. 완료 조건을 모두 확인하고 작업 목록의 상태를 바꾼다.

설계에 없는 내용이 필요하면 임의로 정하지 않고 사용자에게 물은 뒤 설계부터 고친다. 1차 MVP의 기능을 모두 `main`에 합치기 전에는 2차를, 2차를 모두 끝내기 전에는 3차를 구현하지 않는다. 1차에 남은 데이터 수집과 번역, 휴대폰 확인은 2차와 함께 진행한다.

## 브랜치

- `main`은 항상 실행되는 상태로 유지한다.
- 작업 문서 하나에 브랜치를 하나 만들고, 이름을 문서 이름과 맞춘다. 예: `feat/01-data-sync`
- 작업 문서의 작업 하나를 확인할 때마다 한 번 이상 커밋한다.
- 작업 문서의 완료 확인을 모두 마친 뒤 `main`에 합친다. 1차의 1번 작업만 예외로, 데이터를 모두 받아 번역하는 데 오래 걸려 코드를 먼저 합치고 나머지는 이어서 한다.
- 문서만 고칠 때는 `main`에 바로 커밋한다.

## 명령

저장소 루트에서 실행한다.

| 할 일                 | 명령                                                                   |
| --------------------- | ---------------------------------------------------------------------- |
| DB 실행               | `docker compose up -d postgres`                                        |
| API와 웹 개발 서버    | `pnpm dev`                                                             |
| 린트                  | `pnpm lint`                                                            |
| 포맷                  | `pnpm format`                                                          |
| API 타입 검사         | `pnpm --filter api typecheck`                                          |
| 웹 타입 검사          | `pnpm --filter web exec next typegen` 뒤 `pnpm --filter web typecheck` |
| API 테스트            | `pnpm --filter api test`                                               |
| API e2e 테스트        | `pnpm --filter api test:e2e`                                           |
| Prisma 계약 파일 생성 | `pnpm --filter api prisma:emit`                                        |
| DB를 바꾸는 파일 생성 | `pnpm --filter api prisma:plan --name 이름`                            |
| DB에 적용             | `pnpm --filter api prisma:migrate`                                     |
| 테스트용 DB에 적용    | `pnpm --filter api prisma:migrate:test`                                |
| 전국 장소 저장        | `pnpm --filter api sync:places`                                        |
| 상세 정보 저장        | `pnpm --filter api sync:details`                                       |
| 아이템 번역           | `pnpm --filter api translate:items`                                    |
| 바뀐 정보 갱신        | `pnpm --filter api sync:daily`                                         |
| GraphQL 타입 생성     | `pnpm --filter web graphql-codegen` (API가 실행 중이어야 한다)         |

API 테스트에는 `apps/api/env/.env.test`가 필요하다. 테스트용 DB는 `docker compose exec postgres createdb -U nori nori_test`로 한 번 만든다.

## 지킬 것

- API는 GraphQL로 만든다. REST 엔드포인트를 추가하지 않는다.
- 설치된 버전은 최신이라 알고 있는 사용법과 다를 수 있다. `node_modules`의 문서나 공식 문서를 확인하고 쓴다.
- Nest CLI를 쓰지 않는다. API는 `tsc`로 빌드한다.
- `prisma`와 `@prisma/orm-*`의 버전이 다른 것은 의도한 조합이다. 임의로 맞추지 않는다.
- 자동으로 만들어지는 `apps/web/src/gql/`, `apps/api/src/prisma/contract.json`, `apps/api/src/prisma/contract.d.ts`는 직접 고치지 않는다.
- 환경 변수의 값은 출력하거나 문서와 커밋에 남기지 않는다. 새 변수는 `.env.example`에 이름만 추가한다.
- 패키지를 추가하거나 커밋하는 일은 사용자가 요청하거나 확인한 뒤에 한다.
- 문서와 커밋 메시지는 한국어로 쓴다. 커밋 제목은 `feat: 내용`처럼 종류로 시작한다.
- 실제로 실행해서 확인한 것만 완료했다고 적는다.
