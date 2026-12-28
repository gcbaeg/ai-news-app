"use client";

import { SignInButton, useClerk } from "@clerk/nextjs";
import { useEffect } from "react";

/** 로그인하지 않은 접속자에게 로그인 모달을 바로 띄운다. 닫으면 버튼으로 다시 열 수 있다. */
export function LoginPrompt() {
  const clerk = useClerk();

  useEffect(() => {
    if (clerk.loaded && !clerk.isSignedIn) clerk.openSignIn();
  }, [clerk, clerk.loaded]);

  return (
    <SignInButton mode="modal">
      <button className="cursor-pointer rounded-full bg-foreground px-6 py-3 font-medium text-background">
        로그인
      </button>
    </SignInButton>
  );
}
