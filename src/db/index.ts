import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL이 설정되지 않았습니다. .env.local을 확인하세요.");

export const db = drizzle({ client: neon(url) });
