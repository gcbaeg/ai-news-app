"use client";

import { useActionState } from "react";
import { connectNotion, saveNews, type SaveNewsState } from "@/app/dashboard/actions";
import { buttonClass } from "@/components/button-class";

export function SaveNewsButton({ id, saved }: { id: number; saved: boolean }) {
  const [state, action, pending] = useActionState<SaveNewsState>(() => saveNews(id), null);
  const done = saved || (state !== null && "saved" in state);
  const failure = !done && !pending && state !== null && "error" in state ? state : null;

  return (
    <>
      <form action={action}>
        <button type="submit" disabled={done || pending} className={buttonClass.small}>
          {done ? "저장됨" : pending ? "저장 중…" : "뉴스 저장"}
        </button>
      </form>
      {failure && (
        <div className="flex w-full flex-wrap items-center justify-between gap-2">
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {failure.error}
          </p>
          {failure.reconnect && (
            <form action={connectNotion}>
              <button type="submit" className={buttonClass.small}>
                Notion 연결
              </button>
            </form>
          )}
        </div>
      )}
    </>
  );
}
