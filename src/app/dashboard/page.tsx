import { UserButton } from "@clerk/nextjs";
import { and, asc, count, desc, eq, ilike, or } from "drizzle-orm";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { buttonClass } from "@/components/button-class";
import { NewsCard } from "@/components/news-card";
import { NewsSearch } from "@/components/news-search";
import { NewsToolbar } from "@/components/news-toolbar";
import { Pagination } from "@/components/pagination";
import { connectNotion } from "@/app/dashboard/actions";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { getAccess } from "@/lib/auth";
import { dashboardHref } from "@/lib/dashboard-href";
import { isNotionConnected } from "@/lib/notion/oauth";
import { containsPattern, parseQuery } from "@/lib/search";

export const metadata: Metadata = {
  title: "대시보드 | AI 뉴스 수집기",
};

const PAGE_SIZE = 6;

const gridClass = "mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3";

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<Skeleton />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({
  searchParams,
}: Pick<PageProps<"/dashboard">, "searchParams">) {
  // 로그인 안내와 차단 화면은 첫 화면이 담당한다.
  if ((await getAccess()) !== "allowed") redirect("/");

  const { category, q, page: pageParam, notion } = await searchParams;
  const query = parseQuery(q);
  const notionConnected = await isNotionConnected();

  // `기타`(삭제 불가)는 항상 마지막에 둔다.
  const categoryList = await db
    .select({ id: categories.id, name: categories.name })
    .from(categories)
    .orderBy(desc(categories.isDeletable), asc(categories.id));
  const selected = categoryList.find((item) => String(item.id) === category);

  const pattern = containsPattern(query);
  // 선택한 카테고리 안에서 제목과 요약을 대소문자 구분 없이 찾는다.
  const filter = and(
    selected && eq(articles.categoryId, selected.id),
    query
      ? or(
          ilike(articles.titleKo, pattern),
          ilike(articles.originalTitle, pattern),
          ilike(articles.summaryKo, pattern),
        )
      : undefined,
  );
  const [{ total }] = await db.select({ total: count() }).from(articles).where(filter);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  // 주소의 page 값이 숫자가 아니거나 범위를 벗어나면 가까운 페이지를 보여 준다.
  const page = Math.min(Math.max(1, Math.trunc(Number(pageParam)) || 1), totalPages);

  const newsList = await db
    .select({
      id: articles.id,
      url: articles.url,
      source: articles.source,
      originalTitle: articles.originalTitle,
      titleKo: articles.titleKo,
      summaryKo: articles.summaryKo,
      publishedAt: articles.publishedAt,
      status: articles.status,
      notionSavedAt: articles.notionSavedAt,
      categoryName: categories.name,
    })
    .from(articles)
    .leftJoin(categories, eq(articles.categoryId, categories.id))
    .where(filter)
    .orderBy(desc(articles.publishedAt), desc(articles.id))
    .limit(PAGE_SIZE)
    .offset((page - 1) * PAGE_SIZE);

  return (
    <>
      <header className="flex items-center justify-between border-b border-neutral-200 px-4 py-4 sm:px-6 dark:border-neutral-800">
        <span className="text-lg font-semibold">AI 뉴스 수집기</span>
        <div className="flex items-center gap-3">
          <form action={connectNotion}>
            <button type="submit" className={buttonClass.secondary}>
              {notionConnected ? "Notion 다시 연결" : "Notion 연결"}
            </button>
          </form>
          <UserButton />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
        {notion === "error" && (
          <p role="alert" className="mb-3 text-sm text-red-600 dark:text-red-400">
            Notion에 연결하지 못했습니다. 다시 시도해 주세요.
          </p>
        )}
        <NewsToolbar>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <nav aria-label="카테고리" className="flex flex-wrap items-center gap-2">
              <CategoryLink href={dashboardHref({ query })} active={!selected}>
                전체
              </CategoryLink>
              {categoryList.map((item) => (
                <CategoryLink
                  key={item.id}
                  href={dashboardHref({ categoryId: item.id, query })}
                  active={selected?.id === item.id}
                >
                  {item.name}
                </CategoryLink>
              ))}
              <button
                type="button"
                disabled
                title="준비 중"
                className="rounded-full border border-dashed border-neutral-400 px-3 py-1.5 text-sm text-neutral-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-neutral-400"
              >
                + 카테고리 추가
              </button>
            </nav>
            <NewsSearch query={query} categoryId={selected?.id} />
          </div>
        </NewsToolbar>

        {newsList.length === 0 ? (
          <p className="mt-12 text-center text-neutral-600 dark:text-neutral-400">
            {query
              ? `‘${query}’ 검색 결과가 없습니다.`
              : selected
                ? "이 카테고리의 뉴스가 없습니다."
                : "아직 뉴스가 없습니다. `뉴스 가져오기`를 눌러 주세요."}
          </p>
        ) : (
          <div className={gridClass}>
            {newsList.map((news) => (
              <NewsCard key={news.id} news={news} />
            ))}
          </div>
        )}

        <Pagination
          page={page}
          totalPages={totalPages}
          categoryId={selected?.id}
          query={query}
        />
      </main>
    </>
  );
}

function CategoryLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`rounded-full border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
        active
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
      }`}
    >
      {children}
    </Link>
  );
}

function Skeleton() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
      <p className="sr-only">불러오는 중…</p>
      <div aria-hidden className={gridClass}>
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className="h-56 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-900"
          />
        ))}
      </div>
    </main>
  );
}
