# UI 가이드: AI 뉴스 수집기

화면을 만들 때 따르는 기준이다. 기능 요구사항은 `PRD.md`가 우선한다. 스타일은 Tailwind CSS 4 유틸리티 클래스를 쓴다.

## 1. 원칙

- 메인 화면은 뉴스 카드 대시보드 하나다. 화면(경로)을 나누지 않는다. 카드 목록은 6개씩 페이지로 넘긴다.
- 전체적으로 깔끔하고 읽기 편한 스타일로 만든다. 장식보다 제목과 요약의 가독성을 챙긴다.
- 여백을 넉넉히 두고, 그림자·그라데이션·장식용 색은 쓰지 않는다. 영역은 여백과 얇은 테두리로 구분한다.
- 문구는 한국어로 쓴다.
- 라이트·다크 모드는 시스템 설정을 따른다. 색을 지정할 때는 `dark:` 값도 함께 쓴다.

## 2. 화면 구조

```
┌──────────────────────────────────────────────────────────┐
│ AI 뉴스 수집기              [Notion 연결] [계정 버튼]     │  헤더
├──────────────────────────────────────────────────────────┤
│ 뉴스                        [다시 분류] [뉴스 가져오기]   │  도구 모음
│ (전체) (모델·연구) (제품·서비스) … (기타) (+ 카테고리 추가)│  카테고리
│ 3/10개 처리 중…                                           │  진행 상황
│ ┌──────────┐ ┌──────────┐ ┌──────────┐                   │
│ │ 뉴스 카드 │ │ 뉴스 카드 │ │ 뉴스 카드 │                   │  카드 목록
│ └──────────┘ └──────────┘ └──────────┘                   │
└──────────────────────────────────────────────────────────┘
```

| 영역 | 클래스 |
|---|---|
| 헤더 | `flex items-center justify-between border-b border-neutral-200 px-4 py-4 sm:px-6 dark:border-neutral-800` |
| 본문 컨테이너 | `mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6` |
| 도구 모음 | `flex flex-wrap items-center justify-between gap-3` |
| 카드 목록 | `mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3` |

## 3. 색상

기본은 `neutral`, 강조색은 `blue` 하나만 쓴다.

| 용도 | 라이트 | 다크 |
|---|---|---|
| 페이지 배경 | `bg-background` | (변수가 자동 전환) |
| 본문 글자 | `text-foreground` | (변수가 자동 전환) |
| 보조 글자 | `text-neutral-600` | `dark:text-neutral-400` |
| 테두리 | `border-neutral-200` | `dark:border-neutral-800` |
| 카드 배경 | `bg-white` | `dark:bg-neutral-900` |
| 주요 버튼, 선택 상태 | `bg-blue-600 text-white` | 동일 |
| 오류 | `text-red-600` | `dark:text-red-400` |

`background`와 `foreground` 변수는 `src/app/globals.css`에 있다.

## 4. 글꼴과 간격

글꼴은 Geist(`font-sans`)를 쓴다. 지금 `globals.css`의 `body`에 Arial이 지정되어 있으므로, 화면 작업 때 그 줄을 지운다.

| 요소 | 클래스 |
|---|---|
| 앱 이름 | `text-lg font-semibold` |
| 영역 제목 | `text-xl font-semibold` |
| 카드 제목 | `text-base font-semibold leading-snug` |
| 카드 요약 | `text-sm leading-relaxed` |
| 출처·날짜 | `text-xs` + 보조 글자색 |

한국어가 단어 중간에서 끊기지 않게 제목과 요약에 `break-keep`을 넣는다. 간격은 4의 배수 단계(`2`, `3`, `4`, `6`)를 주로 쓴다.

## 5. 버튼

공통: `cursor-pointer rounded-full text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50`

| 종류 | 추가 클래스 | 쓰는 곳 |
|---|---|---|
| 주요 | `bg-blue-600 px-4 py-2 text-white hover:bg-blue-700` | 뉴스 가져오기 |
| 보조 | `border border-neutral-300 px-4 py-2 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800` | 다시 분류, Notion 연결 |
| 작은 버튼 | 보조에서 `px-4 py-2` 대신 `px-3 py-1.5` | 카드의 뉴스 저장, 다시 시도 |

## 6. 카테고리

카드 목록 바로 위에 가로로 놓는다. 순서는 `전체` → 카테고리 목록 → `+ 카테고리 추가`다. **추가 버튼은 항상 마지막 카테고리 바로 뒤에 둔다.**

- 줄: `mt-4 flex flex-wrap items-center gap-2` (좁은 화면에서는 줄바꿈)
- 공통: `cursor-pointer rounded-full border px-3 py-1.5 text-sm`
- 선택됨: `border-blue-600 bg-blue-600 text-white`, `aria-pressed="true"`
- 선택 안 됨: `border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800`
- 추가 버튼: `border-dashed border-neutral-400 text-neutral-600 dark:text-neutral-400`

### 추가

추가 버튼을 누르면 그 자리가 입력창과 `추가`·`취소` 버튼으로 바뀐다. Enter는 추가, Esc는 취소다. 빈 이름이나 이미 있는 이름은 입력창 아래에 오류를 표시한다.

추가한 카테고리는 새로 가져오는 뉴스부터 적용된다. 기존 뉴스는 `다시 분류` 버튼으로 다시 분류한다.

### 수정·삭제

카테고리를 선택하면 줄 아래에 `이름 수정`, `삭제` 텍스트 버튼을 보여 준다.

- `전체`를 선택했을 때는 두 버튼 모두 없다.
- `기타`에는 `삭제`가 없다.
- 삭제 전에는 "이 카테고리의 뉴스는 `기타`로 이동합니다."라고 확인받는다.

### 검색

카테고리 줄의 오른쪽 끝에 작은 입력창과 `검색` 버튼(작은 버튼)을 놓는다. 좁아서 한 줄에 들어가지 않으면 다음 줄 오른쪽 끝으로 내린다. Enter나 버튼으로 검색한다. 선택한 카테고리 안에서 제목과 요약을 찾고, 검색하면 1페이지로 돌아간다. 검색어를 비우고 검색하면 전체를 보여 준다. 결과가 없으면 "‘검색어’ 검색 결과가 없습니다."를 표시한다.

## 7. 뉴스 카드

```
┌────────────────────────────┐
│ [모델·연구]                 │
│ 한국어 제목                  │
│ 한국어 요약 (최대 4줄)        │
│                             │
│ TechCrunch AI · 2026.12.27  │
│ 원문 보기 ↗     [뉴스 저장]   │
└────────────────────────────┘
```

| 요소 | 클래스 |
|---|---|
| 카드 | `flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900` |
| 카테고리 표시 | `self-start rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300` |
| 제목 | 4장의 카드 제목 |
| 요약 | 4장의 카드 요약 + `line-clamp-4` |
| 하단 | `mt-auto flex flex-col gap-2` |

- 최신 발행일 순으로 정렬한다.
- 한 페이지에 6개를 보여 준다. 목록 아래 가운데에 `처음` · `이전` · 페이지 번호 · `다음` · `끝`을 두고, 한 페이지뿐이면 숨긴다. 번호는 첫 페이지, 마지막 페이지, 현재 페이지 앞뒤 2개를 보여 주고 끊기는 곳은 `…`로 표시한다. 1페이지에서는 `처음`·`이전`, 마지막 페이지에서는 `다음`·`끝`을 비활성화한다. 카테고리를 바꾸면 1페이지로 돌아간다.
- 원문 링크는 새 탭에서 연다(`target="_blank" rel="noopener noreferrer"`).
- `line-clamp-4`로 잘린 요약은 `더 보기`로 펼칠 수 있게 한다.
- 저장 버튼 문구: `뉴스 저장` → `저장 중…` → `저장됨`(비활성).

## 8. 상태별 화면

| 상황 | 표시 |
|---|---|
| 목록 불러오는 중 | 카드 모양 스켈레톤 3개 (`animate-pulse`) |
| 뉴스가 없음 | "아직 뉴스가 없습니다. `뉴스 가져오기`를 눌러 주세요." |
| 선택한 카테고리에 뉴스가 없음 | "이 카테고리의 뉴스가 없습니다." |
| 가져오는 중 | 버튼 비활성, 진행 상황 "3/10개 처리 중…" (`aria-live="polite"`) |
| 새 뉴스 없음 | "새 뉴스가 없습니다." |
| 한 사이트 수집 실패 | 진행 상황 위치에 실패한 사이트 이름을 알리고, 나머지는 계속 표시 |
| 기사 처리 실패 | 카드에 원문 제목과 "처리하지 못했습니다.", `다시 시도` 버튼 |
| Notion 미연결·갱신 실패 | "Notion을 다시 연결해 주세요."와 `Notion 연결` 버튼 |

## 9. 접근성

- 키보드만으로 모든 버튼과 입력창을 쓸 수 있어야 한다.
- 포커스 테두리를 없애지 않는다.
- 선택 상태와 오류는 색만으로 구분하지 않고 `aria` 속성이나 문구를 함께 쓴다.
