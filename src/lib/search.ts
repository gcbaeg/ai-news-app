export const MAX_QUERY_LENGTH = 100;

/** 주소의 q 값을 검색어로 바꾼다. 검색하지 않으면 빈 문자열이다. */
export function parseQuery(value: string | string[] | undefined) {
  return typeof value === "string" ? value.trim().slice(0, MAX_QUERY_LENGTH) : "";
}

/** 검색어를 포함하는 LIKE 패턴. `%`, `_`, `\`는 글자 그대로 찾는다. */
export function containsPattern(query: string) {
  return `%${query.replace(/[\\%_]/g, "\\$&")}%`;
}
