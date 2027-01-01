/** 대시보드 주소. 카테고리·검색어·페이지 중 필요한 것만 붙인다. */
export function dashboardHref({
  categoryId,
  query,
  page = 1,
}: {
  categoryId?: number;
  query?: string;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (categoryId !== undefined) params.set("category", String(categoryId));
  if (query) params.set("q", query);
  if (page > 1) params.set("page", String(page));
  const search = params.toString();
  return search ? `/dashboard?${search}` : "/dashboard";
}
