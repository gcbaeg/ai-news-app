import { SignOutButton, UserButton } from "@clerk/nextjs";
import { Suspense } from "react";
import { LoginPrompt } from "@/components/login-prompt";
import { getAccess } from "@/lib/auth";

export default function Home() {
  return (
    <Suspense fallback={<Screen message="불러오는 중…" />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const access = await getAccess();

  if (access === "signed-out") {
    return (
      <Screen message="로그인해야 사용할 수 있습니다.">
        <LoginPrompt />
      </Screen>
    );
  }

  if (access === "forbidden") {
    return (
      <Screen message="이 계정은 접근이 허용되지 않았습니다.">
        <SignOutButton>
          <button className="cursor-pointer rounded-full border px-6 py-3 font-medium">
            로그아웃
          </button>
        </SignOutButton>
      </Screen>
    );
  }

  return (
    <>
      <header className="flex items-center justify-between border-b px-6 py-4">
        <span className="font-semibold">AI 뉴스 수집기</span>
        <UserButton />
      </header>
      <main className="flex flex-1 items-center justify-center p-6">
        <p>로그인되었습니다.</p>
      </main>
    </>
  );
}

function Screen({
  message,
  children,
}: {
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-3xl font-semibold">AI 뉴스 수집기</h1>
      <p>{message}</p>
      {children}
    </main>
  );
}
