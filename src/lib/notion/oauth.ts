import "server-only";
import {
  discoverAuthorizationServerMetadata,
  discoverOAuthProtectedResourceMetadata,
  exchangeAuthorization,
  OAuthError,
  refreshAuthorization,
  registerClient,
  startAuthorization,
  type OAuthClientInformationMixed,
  type OAuthTokens,
} from "@modelcontextprotocol/client";
import { and, eq, isNull, lt, or } from "drizzle-orm";
import { db } from "@/db";
import { notionConnection } from "@/db/schema";

export const MCP_URL = "https://mcp.notion.com/mcp";

// 만료 직전의 토큰은 미리 갱신한다.
const EXPIRY_MARGIN_MS = 60_000;
// 잠금은 토큰 요청 제한 시간보다 길어야 한다.
const REQUEST_TIMEOUT_MS = 15_000;
const LOCK_MS = 30_000;
const WAIT_MS = 500;

/** 연결한 적이 없거나, 갱신할 수 없어 다시 연결해야 하는 상태. */
export class NotionNotConnectedError extends Error {}

type ClientInfo = { redirectUri: string; client: OAuthClientInformationMixed };

const fetchWithTimeout = (url: string | URL, init?: RequestInit) =>
  fetch(url, { ...init, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });

async function discover() {
  const resource = await discoverOAuthProtectedResourceMetadata(MCP_URL);
  const server = resource.authorization_servers?.[0];
  if (!server) throw new Error("Notion 인증 서버를 찾지 못했습니다.");
  const metadata = await discoverAuthorizationServerMetadata(server);
  return { server, metadata, resource: new URL(resource.resource) };
}

async function readConnection() {
  const [row] = await db.select().from(notionConnection).where(eq(notionConnection.id, 1));
  return row;
}

export async function isNotionConnected() {
  return Boolean((await readConnection())?.accessToken);
}

function tokenColumns(tokens: OAuthTokens) {
  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? null,
    expiresAt: tokens.expires_in ? new Date(Date.now() + tokens.expires_in * 1000) : null,
    refreshLockedUntil: null,
  };
}

/** 인증 화면 주소를 만든다. state와 codeVerifier는 콜백까지 호출한 쪽이 보관한다. */
export async function beginAuthorization(redirectUri: string) {
  const { server, metadata, resource } = await discover();

  // 클라이언트 등록은 콜백 주소가 같으면 다시 쓴다.
  const stored = (await readConnection())?.clientInfo as ClientInfo | undefined;
  let client = stored?.redirectUri === redirectUri ? stored.client : undefined;
  if (!client) {
    client = await registerClient(server, {
      metadata,
      clientMetadata: {
        client_name: "AI 뉴스 수집기",
        redirect_uris: [redirectUri],
        grant_types: ["authorization_code", "refresh_token"],
        response_types: ["code"],
        token_endpoint_auth_method: "none",
      },
    });
    // 새 클라이언트에는 이전 토큰을 쓸 수 없으므로 함께 비운다.
    const values = {
      clientInfo: { redirectUri, client },
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      refreshLockedUntil: null,
    };
    await db
      .insert(notionConnection)
      .values({ id: 1, ...values })
      .onConflictDoUpdate({ target: notionConnection.id, set: { ...values, updatedAt: new Date() } });
  }

  const state = crypto.randomUUID();
  const { authorizationUrl, codeVerifier } = await startAuthorization(server, {
    metadata,
    clientInformation: client,
    redirectUrl: redirectUri,
    state,
    resource,
  });
  return { url: authorizationUrl.toString(), state, codeVerifier };
}

export async function finishAuthorization(code: string, codeVerifier: string, iss?: string) {
  const info = (await readConnection())?.clientInfo as ClientInfo | undefined;
  if (!info) throw new Error("Notion 클라이언트 등록 정보가 없습니다.");

  const { server, metadata, resource } = await discover();
  const tokens = await exchangeAuthorization(server, {
    metadata,
    clientInformation: info.client,
    authorizationCode: code,
    iss,
    codeVerifier,
    redirectUri: info.redirectUri,
    resource,
    fetchFn: fetchWithTimeout,
  });
  await db.update(notionConnection).set(tokenColumns(tokens)).where(eq(notionConnection.id, 1));
}

/**
 * 쓸 수 있는 접근 토큰을 돌려준다. 만료됐으면 갱신한다.
 * 갱신 토큰은 한 번만 쓸 수 있으므로, DB 잠금을 잡은 요청 하나만 갱신한다.
 */
export async function getAccessToken(): Promise<string> {
  const deadline = Date.now() + LOCK_MS;

  while (Date.now() < deadline) {
    const row = await readConnection();
    if (!row?.accessToken) throw new NotionNotConnectedError();
    if (!row.expiresAt || row.expiresAt.getTime() > Date.now() + EXPIRY_MARGIN_MS) {
      return row.accessToken;
    }
    if (!row.refreshToken) throw new NotionNotConnectedError();

    const sameToken = and(
      eq(notionConnection.id, 1),
      eq(notionConnection.refreshToken, row.refreshToken),
    );
    const claimed = await db
      .update(notionConnection)
      .set({ refreshLockedUntil: new Date(Date.now() + LOCK_MS) })
      .where(
        and(
          sameToken,
          or(
            isNull(notionConnection.refreshLockedUntil),
            lt(notionConnection.refreshLockedUntil, new Date()),
          ),
        ),
      )
      .returning({ id: notionConnection.id });

    if (claimed.length === 0) {
      // 다른 요청이 갱신 중이다. 잠시 기다렸다가 다시 읽는다.
      await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
      continue;
    }

    try {
      const { server, metadata, resource } = await discover();
      const tokens = await refreshAuthorization(server, {
        metadata,
        clientInformation: (row.clientInfo as ClientInfo).client,
        refreshToken: row.refreshToken,
        resource,
        fetchFn: fetchWithTimeout,
      });
      // 새 갱신 토큰을 바로 저장한다.
      await db.update(notionConnection).set(tokenColumns(tokens)).where(sameToken);
      return tokens.access_token;
    } catch (error) {
      const rejected = error instanceof OAuthError && error.code === "invalid_grant";
      await db
        .update(notionConnection)
        .set(
          rejected
            ? { accessToken: null, refreshToken: null, expiresAt: null, refreshLockedUntil: null }
            : { refreshLockedUntil: null },
        )
        .where(sameToken);
      if (rejected) throw new NotionNotConnectedError();
      throw error;
    }
  }

  throw new Error("Notion 토큰 갱신을 기다리다 시간이 초과되었습니다.");
}
