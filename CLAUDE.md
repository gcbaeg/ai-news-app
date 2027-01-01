# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## 작업 방식

- 사용자에게는 한국어로 답한다.
- 앱 코드는 사용자가 시작하라고 말한 범위에서만 작성한다. PRD의 개발 순서를 한 단계씩 진행한다.
- API 키와 비밀값은 채팅으로 받지 않는다. 사용자가 `.env.local`에 직접 넣는다(`.env*`는 Git에서 제외됨).

## 명령어

```bash
npm run dev     # 개발 서버 (http://localhost:3000)
npm run build   # 프로덕션 빌드, 타입 검사 포함
npm run lint    # ESLint
npm run db:generate  # src/db/schema.ts 변경분으로 마이그레이션 SQL 생성
npm run db:migrate   # .env.local의 Neon DB에 마이그레이션 적용
```

테스트 도구는 아직 없다.

## 새 기능 개발 워크플로

새 기능은 `/news-workflow [브랜치 이름]`으로 시작한다(`.claude/commands/news-workflow.md`).

1. 현재 브랜치가 `master`인지 확인한다. 아니면 경고하고 이동할지 묻는다.
2. 새 브랜치를 만든다. 이름이 없으면 개발할 기능을 묻고 영어 소문자-하이픈 형식으로 제안한다.
3. 이 파일을 참고해 기술 스택과 컨벤션을 알려 주고 개발을 시작한다.
4. `완료` 또는 `done`을 입력하면 변경 파일과 커밋 메시지 제안을 보여 주고, 확인을 받아 커밋한 뒤 `master`에 병합한다.
5. 작업 내용을 요약한다.

## 현재 상태

2단계(Neon·Drizzle 설정)까지 구현했다. 4단계 중 `/dashboard`의 카드 목록과 카테고리 필터를 먼저 만들었고, `뉴스 가져오기`는 RSS 수집까지 동작하며(`src/lib/rss/`, `src/app/dashboard/actions.ts`), Claude 처리 전이라 `summaryKo`에 원문 요약을 임시로 넣고 `status`는 `pending`이다. 카테고리 관리와 다시 분류 버튼은 비활성 상태다. 5단계의 Notion 연결(OAuth)과 카드의 `뉴스 저장`은 구현했다(`src/lib/notion/`, `src/app/api/notion/callback/`). 저장할 데이터베이스는 `.env.local`의 `NOTION_DATABASE_ID`로 정한다. DB 연결은 `src/db/index.ts`의 `db`, 테이블 정의는 `src/db/schema.ts`, 마이그레이션(초기 카테고리 포함)은 `drizzle/`에 있다. 로그인·허용 계정 검사는 `src/lib/auth.ts`의 `getAccess()`를 쓰고, 서버 액션과 라우트 핸들러에서도 이 함수로 확인한다. 요구사항, 데이터 초안, 개발 순서의 기준 문서는 `PRD.md`다.

## 구조 (PRD 기준, Claude 처리는 아직 구현 전)

흐름은 `뉴스 가져오기` 버튼 → RSS 2곳 수집 → 최근 24시간 선별 → URL 중복 제외 → 기사별 Claude API 번역·요약·분류 → Neon(Drizzle) 저장 → 카드 목록이다.

- 본인 전용 앱이다. Clerk 로그인과 별도로 허용 계정인지 화면과 모든 서버 요청에서 확인한다.
- Notion 저장은 학습 목적으로 원격 MCP 서버(OAuth + PKCE)를 쓴다. Notion REST API나 내부 통합 토큰 방식으로 바꾸지 않는다. Next.js 서버가 MCP 도구를 직접 호출하며 Claude API를 거치지 않는다.

## UI

화면을 만들거나 고치기 전에 `ui.md`를 읽고 따른다. 전체적으로 깔끔하고 읽기 편한 스타일을 유지한다.

## Next.js 설정에서 주의할 점

- `next.config.ts`에 `cacheComponents`와 `partialPrefetching`이 켜져 있다. 데이터 조회는 기본이 동적이며 `use cache`로 캐시를 선택한다. `runtime` 라우트 설정은 쓸 수 없다. 인증을 구현하기 전에 `node_modules/next/dist/docs/app/guides/authentication-with-cache-components.md`를 읽는다.
- Middleware는 `proxy.ts`로 이름이 바뀌었다. 이 프로젝트에서는 `src/proxy.ts`에 둔다.
- 경로 별칭 `@/*`는 `src/*`를 가리킨다.
- Tailwind CSS 4는 `next.config.ts`의 Turbopack 로더(`@tailwindcss/turbopack`)로 처리한다.
