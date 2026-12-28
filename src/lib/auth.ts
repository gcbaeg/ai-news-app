import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";

export type Access = "signed-out" | "forbidden" | "allowed";

/** 로그인 여부와 허용 계정인지 확인한다. 이후 모든 서버 요청에서도 이 함수로 검사한다. */
export async function getAccess(): Promise<Access> {
  const { isAuthenticated } = await auth();
  if (!isAuthenticated) return "signed-out";

  // ALLOWED_EMAIL이 비어 있으면 아무도 허용하지 않는다.
  const allowed = process.env.ALLOWED_EMAIL?.trim().toLowerCase();
  const email = (await currentUser())?.primaryEmailAddress;

  if (
    !allowed ||
    email?.verification?.status !== "verified" ||
    email.emailAddress.toLowerCase() !== allowed
  ) {
    return "forbidden";
  }
  return "allowed";
}
