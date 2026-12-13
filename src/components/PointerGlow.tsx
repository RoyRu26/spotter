"use client";

import { useEffect } from "react";

/**
 * Feeds the cursor light (see .glow-grid in globals.css): writes the pointer
 * position to --mx/--my on <html>, once per frame. Mouse and trackpad only;
 * touch screens never get a light that would stick where the finger lifted.
 */
export function PointerGlow() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const root = document.documentElement;
    let frame = 0;
    let x = 0;
    let y = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        root.style.setProperty("--mx", `${x}px`);
        root.style.setProperty("--my", `${y}px`);
      });
    };
    const off = () => {
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
    };
    document.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", off);
    window.addEventListener("blur", off);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", off);
      window.removeEventListener("blur", off);
      off();
    };
  }, []);
  return null;
}
