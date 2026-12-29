import { decodeHTML } from "entities";
import Parser from "rss-parser";
import type { Source } from "./sources";

const TIMEOUT_MS = 10_000;

export type FeedArticle = {
  url: string;
  source: string;
  title: string;
  content: string;
  summary: string;
  publishedAt: Date;
};

const parser = new Parser();

/** HTML에서 이미지 설명을 빼고 글자만 남긴다. */
function toText(html: string) {
  const text = html
    .replace(/<(figure|script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|li|h[1-6]|blockquote)>|<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "");
  return decodeHTML(text).replace(/\s+/g, " ").trim();
}

/** 피드 하나를 읽는다. RSS(TechCrunch)와 Atom(The Verge)을 모두 처리한다. */
export async function fetchFeed({ name, feedUrl }: Source): Promise<FeedArticle[]> {
  // 시간 제한을 걸기 위해 parseURL 대신 직접 요청한다.
  const response = await fetch(feedUrl, {
    cache: "no-store",
    // TechCrunch는 일부 User-Agent(Node 기본값, rss-parser)를 403으로 거절한다.
    headers: { "User-Agent": "ai-news-reader/1.0", Accept: "application/rss+xml, application/atom+xml, application/xml" },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${name} 피드 요청 실패: ${response.status}`);

  const feed = await parser.parseString(await response.text());

  return feed.items.flatMap((item) => {
    const url = item.link?.trim();
    const title = toText(item.title ?? "");
    const publishedAt = new Date(item.isoDate ?? "");
    // 링크는 화면에서 그대로 열리므로 http(s)만 받는다.
    if (!url || !/^https?:\/\//i.test(url) || !title || Number.isNaN(publishedAt.getTime())) {
      return [];
    }
    const content = toText(item.content ?? item.summary ?? "");
    // Atom에는 요약이 따로 있고, RSS는 본문(description)이 곧 요약이다.
    const summary = toText(item.summary ?? "") || content;

    return [{ url, source: name, title, content, summary, publishedAt }];
  });
}
