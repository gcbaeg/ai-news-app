"use client";

import { useEffect, useRef, useState } from "react";

/** 4줄까지 보여 주고, 잘린 경우에만 `더 보기`를 표시한다. */
export function Summary({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [clamped, setClamped] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || expanded) return;

    // 화면 폭이 바뀌면 줄 수도 달라지므로 다시 확인한다.
    const observer = new ResizeObserver(() => {
      setClamped(element.scrollHeight > element.clientHeight);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <div className="flex flex-col items-start gap-1">
      <p
        ref={ref}
        className={`text-sm leading-relaxed break-keep wrap-anywhere ${expanded ? "" : "line-clamp-4"}`}
      >
        {text}
      </p>
      {(clamped || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
          className="cursor-pointer text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          {expanded ? "접기" : "더 보기"}
        </button>
      )}
    </div>
  );
}
