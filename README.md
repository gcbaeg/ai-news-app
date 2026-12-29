# AI 뉴스 수집기

해외 AI 뉴스를 RSS로 모아 카드로 보여 주고, 원하는 뉴스를 Notion 데이터베이스에 저장하는 웹앱입니다. 한 사람이 쓰는 개인용 앱이며, Notion MCP 서버 연동(OAuth, 토큰 관리)을 익히는 것이 목표입니다.

## 기능

| 기능 | 상태 |
|---|---|
| Clerk 로그인과 허용 계정 제한 | 구현 |
| TechCrunch AI, The Verge AI의 최근 24시간 뉴스 수집 (URL 중복 제외) | 구현 |
| 카드 목록, 카테고리 필터, 6개씩 페이지 나누기 | 구현 |
| Notion 연결(OAuth + PKCE)과 `뉴스 저장` | 구현 |
| Claude API로 한국어 번역·요약·분류 | 예정 |
| 카테고리 추가·수정·삭제, 다시 분류 | 예정 |

번역·요약을 붙이기 전이라 카드에는 RSS의 원문 제목과 요약이 표시됩니다.

## 기술 스택

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4
- Clerk
- Neon(Postgres), Drizzle ORM
- Notion 원격 MCP 서버, `@modelcontextprotocol/client`

## 시작하기

### 1. 준비물

- Node.js 20.9 이상
- [Clerk](https://clerk.com) 애플리케이션
- [Neon](https://neon.com) 데이터베이스
- Notion 계정과 뉴스를 저장할 데이터베이스

### 2. 설치

```bash
git clone https://github.com/gcbaeg/ai-news-app.git
cd ai-news-app
npm install
```

### 3. 환경 변수

프로젝트 루트에 `.env.local` 파일을 만듭니다. 이 파일은 Git에서 제외됩니다.

```bash
# Clerk 대시보드의 API keys 화면
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# 로그인을 허용할 이메일 (인증된 기본 이메일이어야 합니다)
ALLOWED_EMAIL=

# Neon 연결 문자열
DATABASE_URL=

# 뉴스를 저장할 Notion 데이터베이스 ID
NOTION_DATABASE_ID=
```

Notion API 토큰은 필요하지 않습니다. 앱 화면에서 OAuth로 연결합니다.

### 4. Notion 데이터베이스

아래 속성을 이름 그대로 만듭니다.

| 속성 이름 | 유형 |
|---|---|
| 제목 | 제목 |
| 요약 | 텍스트 |
| 카테고리 | 선택 |
| 출처 | 선택 |
| 발행일 | 날짜 |
| 원문 링크 | URL |

선택 항목은 미리 만들지 않아도 됩니다. 저장할 때 앱이 추가합니다.

데이터베이스 ID는 데이터베이스 주소의 32자리 문자열입니다(`?v=` 앞부분).

### 5. 실행

```bash
npm run db:migrate   # 테이블과 초기 카테고리 생성
npm run dev          # http://localhost:3000
```

## 사용 방법

1. 허용한 계정으로 로그인합니다.
2. `뉴스 가져오기`를 눌러 새 뉴스를 수집합니다.
3. 헤더의 `Notion 연결`을 눌러 접근을 허용합니다.
4. 카드의 `뉴스 저장`을 누르면 Notion에 저장되고 버튼이 `저장됨`으로 바뀝니다.

## 명령어

| 명령 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (타입 검사 포함) |
| `npm run start` | 빌드한 앱 실행 |
| `npm run lint` | ESLint |
| `npm run db:generate` | `src/db/schema.ts` 변경분의 마이그레이션 SQL 생성 |
| `npm run db:migrate` | 마이그레이션 적용 |

## 폴더 구조

```
src/
  app/          화면, 서버 액션, Notion OAuth 콜백
  components/   뉴스 카드, 도구 모음, 페이지 나누기
  db/           Drizzle 연결과 테이블 정의
  lib/rss/      RSS 수집
  lib/notion/   OAuth, 토큰 갱신, MCP 도구 호출
drizzle/        마이그레이션
```

## 문서

- [PRD.md](PRD.md): 요구사항과 개발 순서
- [ui.md](ui.md): 화면 가이드
