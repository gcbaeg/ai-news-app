"use client";

import { useActionState } from "react";
import { fetchNews, type FetchNewsState } from "@/app/dashboard/actions";
import { buttonClass } from "@/components/button-class";

function message(state: FetchNewsState) {
  if (!state) return null;
  if (state.error !== undefined) return { text: state.error, isError: true };

  const { added, failedSources } = state;
  const result = added > 0 ? `새 뉴스 ${added}개를 가져왔습니다.` : "새 뉴스가 없습니다.";
  if (failedSources.length === 0) return { text: result, isError: false };
  return { text: `${failedSources.join(", ")} 수집에 실패했습니다. ${result}`, isError: true };
}

/** 도구 모음. 진행 상황은 ui.md에 따라 카테고리(children) 아래에 표시한다. */
export function NewsToolbar({ children }: { children: React.ReactNode }) {
  const [state, action, pending] = useActionState(fetchNews, null);
  const status = pending ? { text: "뉴스를 가져오는 중…", isError: false } : message(state);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">뉴스</h1>
        <form action={action} className="flex gap-2">
          <button type="button" disabled title="준비 중" className={buttonClass.secondary}>
            다시 분류
          </button>
          <button type="submit" disabled={pending} className={buttonClass.primary}>
            뉴스 가져오기
          </button>
        </form>
      </div>

      {children}

      <p
        aria-live="polite"
        className={`mt-3 text-sm empty:mt-0 ${
          status?.isError
            ? "text-red-600 dark:text-red-400"
            : "text-neutral-600 dark:text-neutral-400"
        }`}
      >
        {status?.text}
      </p>
    </>
  );
}
