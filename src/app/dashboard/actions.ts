"use server";

import { refresh } from "next/cache";
import { getAccess } from "@/lib/auth";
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
