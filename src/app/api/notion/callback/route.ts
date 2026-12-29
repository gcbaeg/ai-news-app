import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { getAccess } from "@/lib/auth";
import { finishAuthorization } from "@/lib/notion/oauth";

/** Notion 인증 화면에서 돌아오는 주소. */
export async function GET(request: NextRequest) {
  if ((await getAccess()) !== "allowed") {
    return new NextResponse("권한이 없습니다.", { status: 403 });
  }

  const cookieStore = await cookies();
  const [state, codeVerifier] = cookieStore.get("notion_oauth")?.value.split(":") ?? [];
  cookieStore.delete("notion_oauth");

  const params = request.nextUrl.searchParams;
  const code = params.get("code");
  let result = "error";

  if (code && codeVerifier && params.get("state") === state) {
    try {
      await finishAuthorization(code, codeVerifier, params.get("iss") ?? undefined);
      result = "connected";
    } catch (error) {
      console.error(error);
    }
  }

  return NextResponse.redirect(new URL(`/dashboard?notion=${result}`, request.url));
}
