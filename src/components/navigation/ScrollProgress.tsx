"use client";

import { useEffect, useState } from "react";

export function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    function handleScroll() {
      const el = document.documentElement;
      const denom = el.scrollHeight - el.clientHeight || 1;
      setProgress(Math.min(100, Math.max(0, (el.scrollTop / denom) * 100)));
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 h-1 bg-aqua-teal z-50 transition-[width] duration-75"
      style={{ width: `${progress}%` }}
    />
  );
}
