"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { articles, categories } from "@/db/schema";
import { getAccess } from "@/lib/auth";
import { beginAuthorization, NotionNotConnectedError } from "@/lib/notion/oauth";
import { saveToNotion } from "@/lib/notion/save";
import { collectNews, type CollectResult } from "@/lib/rss/collect";

export type FetchNewsState = (CollectResult & { error?: undefined }) | { error: string } | null;

export async function fetchNews(): Promise<FetchNewsState> {
  if ((await getAccess()) !== "allowed") return { error: "권한이 없습니다." };

  try {
    const result = await collectNews();
    refresh();
    return result;
  } catch (error) {
    console.error(error);
    return { error: "뉴스를 가져오지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}

export async function connectNotion() {
  if ((await getAccess()) !== "allowed") redirect("/");

  const origin = (await headers()).get("origin");
  let url = "/dashboard?notion=error";
  try {
    const started = await beginAuthorization(`${origin}/api/notion/callback`);
    (await cookies()).set("notion_oauth", `${started.state}:${started.codeVerifier}`, {
      httpOnly: true,
      sameSite: "lax",
      secure: origin?.startsWith("https:"),
      path: "/api/notion",
      maxAge: 600,
    });
    url = started.url;
  } catch (error) {
    console.error(error);
  }
  redirect(url);
}

export type SaveNewsState = { saved: true } | { error: string; reconnect?: boolean } | null;

export async function saveNews(id: number): Promise<SaveNewsState> {
  if ((await getAccess()) !== "allowed") return { error: "권한이 없습니다." };
  // 서버 액션의 인자는 신뢰할 수 없다.
  if (!Number.isInteger(id)) return { error: "잘못된 요청입니다." };

  try {
    const [news] = await db
      .select({ article: articles, category: categories.name })
      .from(articles)
      .leftJoin(categories, eq(articles.categoryId, categories.id))
      .where(eq(articles.id, id));
    if (!news) return { error: "뉴스를 찾을 수 없습니다." };

    const { article, category } = news;
    if (!article.notionSavedAt) {
      await saveToNotion({
        title: article.titleKo ?? article.originalTitle,
        summary: article.summaryKo ?? "",
        category,
        source: article.source,
        publishedAt: article.publishedAt,
        url: article.url,
      });
      await db.update(articles).set({ notionSavedAt: new Date() }).where(eq(articles.id, id));
    }
    refresh();
    return { saved: true };
  } catch (error) {
    if (error instanceof NotionNotConnectedError) {
      return { error: "Notion을 다시 연결해 주세요.", reconnect: true };
    }
    console.error(error);
    return { error: "저장하지 못했습니다. 잠시 후 다시 시도해 주세요." };
  }
}
