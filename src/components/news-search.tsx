import Form from "next/form";
import { buttonClass } from "@/components/button-class";
import { MAX_QUERY_LENGTH } from "@/lib/search";

/** 키워드 검색. Enter나 `검색` 버튼으로 주소의 q를 바꾸고 1페이지를 보여 준다. */
export function NewsSearch({ query, categoryId }: { query: string; categoryId?: number }) {
  return (
    <Form action="/dashboard" role="search" className="ml-auto flex gap-2">
      {categoryId !== undefined && <input type="hidden" name="category" value={categoryId} />}
      {/* key: 주소의 검색어가 바뀌면 입력창도 그 값으로 다시 채운다. */}
      <input
        key={query}
        type="search"
        name="q"
        defaultValue={query}
        maxLength={MAX_QUERY_LENGTH}
        placeholder="키워드로 뉴스 검색"
        aria-label="뉴스 검색어"
        className="w-40 min-w-0 rounded-full border border-neutral-300 bg-white px-3 py-1.5 text-sm sm:w-48 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-neutral-700 dark:bg-neutral-900"
      />
      <button type="submit" className={buttonClass.small}>
        검색
      </button>
    </Form>
  );
}
