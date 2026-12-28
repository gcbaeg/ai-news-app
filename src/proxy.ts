import { clerkMiddleware } from "@clerk/nextjs/server";

// 요청에서 Clerk 세션을 읽을 수 있게 한다. 접근 차단은 각 페이지와 서버 요청에서 확인한다.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Next.js 내부 경로와 정적 파일은 제외한다.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
    "/__clerk/(.*)",
  ],
};
