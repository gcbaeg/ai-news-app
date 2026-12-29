import { buttonClass } from "@/components/button-class";
import { SaveNewsButton } from "@/components/save-news-button";
import { Summary } from "@/components/summary";

export type News = {
  id: number;
  url: string;
  source: string;
  originalTitle: string;
  titleKo: string | null;
  summaryKo: string | null;
  publishedAt: Date;
  status: "pending" | "done" | "failed";
  notionSavedAt: Date | null;
  categoryName: string | null;
};

// en-CA는 YYYY-MM-DD 형식이다.
const dateFormat = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const mutedClass = "text-neutral-600 dark:text-neutral-400";

export function NewsCard({ news }: { news: News }) {
  return (
    <article className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      {news.categoryName && (
        <span className="self-start rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
          {news.categoryName}
        </span>
      )}
      <h2 className="text-base font-semibold leading-snug break-keep wrap-anywhere">
        {news.titleKo ?? news.originalTitle}
      </h2>

      {news.status === "failed" ? (
        <div className="flex flex-col items-start gap-2">
          <p className="text-sm text-red-600 dark:text-red-400">처리하지 못했습니다.</p>
          <button type="button" disabled title="준비 중" className={buttonClass.small}>
            다시 시도
          </button>
        </div>
      ) : news.summaryKo ? (
        // Claude 처리 전에는 원문 요약이 임시로 들어 있다.
        <Summary text={news.summaryKo} />
      ) : (
        news.status === "pending" && (
          <p className={`text-sm ${mutedClass}`}>번역·요약을 기다리는 중입니다.</p>
        )
      )}

      <div className="mt-auto flex flex-col gap-2">
        <p className={`text-xs ${mutedClass}`}>
          {news.source} ·{" "}
          <time dateTime={news.publishedAt.toISOString()}>
            {dateFormat.format(news.publishedAt).replaceAll("-", ".")}
          </time>
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href={news.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium hover:underline"
          >
            원문 보기 ↗
          </a>
          <SaveNewsButton id={news.id} saved={news.notionSavedAt !== null} />
        </div>
      </div>
    </article>
  );
}
