import "server-only";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { fetchFeed } from "./fetch-feed";
import { sources } from "./sources";

const WINDOW_MS = 24 * 60 * 60 * 1000;

export type CollectResult = { added: number; failedSources: string[] };

/** 최근 24시간의 뉴스를 저장한다. 이미 저장한 URL은 건너뛴다. */
export async function collectNews(): Promise<CollectResult> {
  const results = await Promise.allSettled(sources.map(fetchFeed));
  const since = Date.now() - WINDOW_MS;

  const failedSources: string[] = [];
  const recent = results.flatMap((result, i) => {
    if (result.status === "rejected") {
      console.error(result.reason);
      failedSources.push(sources[i].name);
      return [];
    }
    return result.value.filter((item) => item.publishedAt.getTime() >= since);
  });

  if (recent.length === 0) return { added: 0, failedSources };

  const inserted = await db
    .insert(articles)
    .values(
      recent.map((item) => ({
        url: item.url,
        source: item.source,
        originalTitle: item.title,
        originalContent: item.content,
        publishedAt: item.publishedAt,
        // Claude 처리를 붙이기 전까지 원문 요약을 임시로 넣는다. 상태는 pending으로 둔다.
        summaryKo: item.summary || null,
      })),
    )
    .onConflictDoNothing({ target: articles.url })
    .returning({ id: articles.id });

  return { added: inserted.length, failedSources };
}
