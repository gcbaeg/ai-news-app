import "server-only";
import {
  Client,
  SdkHttpError,
  StreamableHTTPClientTransport,
  UnauthorizedError,
} from "@modelcontextprotocol/client";
import { getAccessToken, MCP_URL, NotionNotConnectedError } from "./oauth";

export type NotionNews = {
  title: string;
  summary: string;
  category: string | null;
  source: string;
  publishedAt: Date;
  url: string;
};

type SelectOption = { name: string; color?: string };
type Schema = Record<string, { options?: SelectOption[] }>;

// en-CA는 YYYY-MM-DD 형식이다.
const dateFormat = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" });

async function callTool(client: Client, name: string, args: Record<string, unknown>) {
  const result = await client.callTool({ name, arguments: args });
  const text = result.content.flatMap((item) => (item.type === "text" ? [item.text] : [])).join("\n");
  if (result.isError) throw new Error(`${name} 실패: ${text}`);
  return text;
}

/** notion-fetch 결과에서 데이터 소스 ID와 속성 정의를 읽는다. */
async function readDataSource(client: Client, databaseId: string) {
  const raw = await callTool(client, "notion-fetch", { id: databaseId });
  const body: string = JSON.parse(raw).text;
  const id = body.match(/<data-source url="collection:\/\/([^"]+)"/)?.[1];
  const state = body.match(/<data-source-state>\s*([\s\S]*?)\s*<\/data-source-state>/)?.[1];
  if (!id || !state) throw new Error("Notion 데이터베이스 구조를 읽지 못했습니다.");
  return { id, schema: JSON.parse(state).schema as Schema };
}

const quote = (value: string) => `'${value.replaceAll("'", "''")}'`;

/** 선택 속성은 없는 값을 거절하므로, 저장 전에 선택지를 추가한다. */
async function ensureOptions(
  client: Client,
  dataSource: { id: string; schema: Schema },
  values: Record<string, string>,
) {
  const statements = Object.entries(values).flatMap(([property, value]) => {
    const options = dataSource.schema[property]?.options ?? [];
    if (options.some((option) => option.name === value)) return [];
    // 빠뜨린 선택지는 삭제되므로 기존 것을 모두 다시 적는다.
    const all = [...options, { name: value }].map(
      (option) => `${quote(option.name)}:${option.color ?? "default"}`,
    );
    return [`ALTER COLUMN "${property}" SET SELECT(${all.join(", ")})`];
  });

  if (statements.length === 0) return;
  await callTool(client, "notion-update-data-source", {
    data_source_id: dataSource.id,
    statements: statements.join("; "),
  });
}

/** Notion 데이터베이스에 뉴스 한 건을 페이지로 만든다. */
export async function saveToNotion(news: NotionNews) {
  const databaseId = process.env.NOTION_DATABASE_ID?.trim();
  if (!databaseId) throw new Error("NOTION_DATABASE_ID가 설정되지 않았습니다.");

  const token = await getAccessToken();
  const client = new Client({ name: "ai-news-collector", version: "0.1.0" });

  try {
    await client.connect(
      new StreamableHTTPClientTransport(new URL(MCP_URL), {
        authProvider: { token: async () => token },
      }),
    );

    const dataSource = await readDataSource(client, databaseId);
    // 선택지 이름에는 쉼표를 쓸 수 없다.
    const selects: Record<string, string> = { 출처: news.source.replaceAll(",", " ") };
    if (news.category) selects["카테고리"] = news.category.replaceAll(",", " ");
    await ensureOptions(client, dataSource, selects);

    await callTool(client, "notion-create-pages", {
      parent: { type: "data_source_id", data_source_id: dataSource.id },
      pages: [
        {
          properties: {
            제목: news.title,
            요약: news.summary,
            ...selects,
            "date:발행일:start": dateFormat.format(news.publishedAt),
            "원문 링크": news.url,
          },
        },
      ],
    });
  } catch (error) {
    if (
      error instanceof UnauthorizedError ||
      (error instanceof SdkHttpError && error.status === 401)
    ) {
      throw new NotionNotConnectedError();
    }
    throw error;
  } finally {
    await client.close();
  }
}
