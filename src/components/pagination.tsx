import Link from "next/link";
import { pageItems } from "@/lib/page-items";

const base =
  "rounded-full border px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";
const idle =
  "border-neutral-300 hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800";

/** [처음] [이전] 번호 [다음] [끝]. 표시할 번호는 pageItems가 정한다. */
export function Pagination({
  page,
  totalPages,
  categoryId,
}: {
  page: number;
  totalPages: number;
  categoryId?: number;
}) {
  if (totalPages <= 1) return null;

  const href = (target: number) => {
    const params = new URLSearchParams();
    if (categoryId !== undefined) params.set("category", String(categoryId));
    if (target > 1) params.set("page", String(target));
    const query = params.toString();
    return query ? `/dashboard?${query}` : "/dashboard";
  };

  const step = (label: string, target: number, enabled: boolean) =>
    enabled ? (
      <Link href={href(target)} className={`${base} ${idle}`}>
        {label}
      </Link>
    ) : (
      <span aria-disabled="true" className={`${base} border-neutral-300 opacity-50 dark:border-neutral-700`}>
        {label}
      </span>
    );

  return (
    <nav aria-label="페이지" className="mt-6 flex flex-wrap items-center justify-center gap-2">
      {step("처음", 1, page > 1)}
      {step("이전", page - 1, page > 1)}
      {pageItems(page, totalPages).map((item, i) =>
        item === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-sm text-neutral-600 dark:text-neutral-400">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={href(item)}
            aria-current={item === page ? "page" : undefined}
            aria-label={`${item}페이지`}
            className={`${base} ${item === page ? "border-blue-600 bg-blue-600 text-white" : idle}`}
          >
            {item}
          </Link>
        ),
      )}
      {step("다음", page + 1, page < totalPages)}
      {step("끝", totalPages, page < totalPages)}
    </nav>
  );
}
