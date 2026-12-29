import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

const timestamptz = (name: string) => timestamp(name, { withTimezone: true });

export const articleStatus = pgEnum("article_status", ["pending", "done", "failed"]);

export const categories = pgTable("categories", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  isDeletable: boolean("is_deletable").notNull().default(true),
  createdAt: timestamptz("created_at").notNull().defaultNow(),
});

export const articles = pgTable(
  "articles",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    url: text("url").notNull().unique(),
    source: text("source").notNull(),
    originalTitle: text("original_title").notNull(),
    originalContent: text("original_content").notNull(),
    publishedAt: timestamptz("published_at").notNull(),
    // 아래 세 항목은 Claude 처리 전에는 비어 있다.
    titleKo: text("title_ko"),
    summaryKo: text("summary_ko"),
    // 뉴스가 남아 있는 카테고리는 삭제할 수 없다. 먼저 `기타`로 옮긴다.
    categoryId: integer("category_id").references(() => categories.id, {
      onDelete: "restrict",
    }),
    status: articleStatus("status").notNull().default("pending"),
    // 비어 있으면 Notion에 저장하지 않은 뉴스다.
    notionSavedAt: timestamptz("notion_saved_at"),
    createdAt: timestamptz("created_at").notNull().defaultNow(),
  },
  (table) => [
    index("articles_published_at_idx").on(table.publishedAt.desc()),
    index("articles_category_id_idx").on(table.categoryId),
  ],
);

/** 사용자가 1명이므로 한 행만 둔다. */
export const notionConnection = pgTable(
  "notion_connection",
  {
    id: integer("id").primaryKey().default(1),
    clientInfo: jsonb("client_info").notNull(),
    // 클라이언트 등록 후 인증을 마치기 전에는 토큰이 없다.
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    expiresAt: timestamptz("expires_at"),
    // 토큰 갱신이 동시에 실행되지 않게 하는 잠금. 이 시각까지 다른 요청은 기다린다.
    refreshLockedUntil: timestamptz("refresh_locked_until"),
    updatedAt: timestamptz("updated_at")
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [check("notion_connection_single_row", sql`${table.id} = 1`)],
);
