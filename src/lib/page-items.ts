const AROUND = 2;

/** 첫 페이지, 마지막 페이지, 현재 페이지 앞뒤 2개를 고른다. 번호가 끊기는 곳은 "…"로 표시한다. */
export function pageItems(page: number, totalPages: number): (number | "…")[] {
  const start = Math.max(1, page - AROUND);
  const end = Math.min(totalPages, page + AROUND);
  const numbers = new Set([1, totalPages]);
  for (let number = start; number <= end; number++) numbers.add(number);

  const sorted = [...numbers].sort((a, b) => a - b);
  return sorted.flatMap((number, i) =>
    i > 0 && number - sorted[i - 1] > 1 ? ["…" as const, number] : [number],
  );
}
