"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export default function TopLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fade, setFade] = useState(false);

  const trickleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const finishTimerRef = useRef<NodeJS.Timeout | null>(null);

  const clearAllTimers = () => {
    if (trickleTimerRef.current) {
      clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (finishTimerRef.current) {
      clearTimeout(finishTimerRef.current);
      finishTimerRef.current = null;
    }
  };

  const startProgress = () => {
    clearAllTimers();
    setFade(false);
    setVisible(true);
    setProgress(15);

    trickleTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev < 35) return prev + Math.floor(Math.random() * 8 + 5);
        if (prev < 65) return prev + Math.floor(Math.random() * 5 + 3);
        if (prev < 85) return prev + Math.floor(Math.random() * 3 + 1);
        if (prev < 95) return prev + 0.4;
        return prev;
      });
    }, 220);
  };

  const finishProgress = () => {
    clearAllTimers();
    setProgress(100);

    finishTimerRef.current = setTimeout(() => {
      setFade(true);
      finishTimerRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
        setFade(false);
      }, 300);
    }, 200);
  };

  useEffect(() => {
    if (visible) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      finishProgress();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement).closest("a");
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      const target = anchor.getAttribute("target");
      const isExternal =
        target === "_blank" || anchor.getAttribute("rel")?.includes("external");
      const isModifierKey = e.metaKey || e.ctrlKey || e.shiftKey || e.altKey;

      if (href && href.startsWith("/") && !isExternal && !isModifierKey) {
        const currentUrl = window.location.pathname + window.location.search;

        if (href !== currentUrl && !href.startsWith("/#")) {
          startProgress();
        }
      }
    };

    document.addEventListener("click", handleClick);
    return () => {
      document.removeEventListener("click", handleClick);
      clearAllTimers();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!visible) return;
    const safetyTimer = setTimeout(() => {
      finishProgress();
    }, 8000);
    return () => clearTimeout(safetyTimer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 inset-x-0 z-99999 h-0.75 w-full overflow-hidden pointer-events-none bg-primary-subtle/20"
    >
      <div
        className="relative h-full inset-s-0"
        style={{
          width: `${progress}%`,
          background: "linear-gradient(90deg, #0c857a, #0fa396)",
          boxShadow: "0 0 10px #0fa396, 0 0 5px #0c857a",
          opacity: fade ? 0 : 1,
          transition: fade
            ? "opacity 300ms ease"
            : "width 250ms cubic-bezier(0.4, 0, 0.2, 1), opacity 150ms ease",
        }}
      >
        <div
          className="absolute top-0 bottom-0 inset-e-0 w-24 pointer-events-none"
          style={{
            boxShadow: "0 0 12px #0fa396, 0 0 6px #0fa396",
            opacity: 0.85,
          }}
        />
      </div>
    </div>
  );
}
