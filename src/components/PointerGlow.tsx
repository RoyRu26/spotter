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
    let active = false;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      root.style.setProperty("--mx", `${x}px`);
      root.style.setProperty("--my", `${y}px`);
      document.querySelectorAll<SVGSVGElement>("svg.sport-icon").forEach((icon) => {
        const rect = icon.getBoundingClientRect();
        const distance = Math.hypot(x - rect.left - rect.width / 2, y - rect.top - rect.height / 2);
        const strength = Math.max(0, 1 - distance / 240);
        if (strength) icon.style.setProperty("--icon-light", `${Math.round(strength * 100)}%`);
        else icon.style.removeProperty("--icon-light");
      });
    };
    const schedule = () => {
      if (active && !frame) frame = requestAnimationFrame(paint);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      active = true;
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const off = () => {
      active = false;
      cancelAnimationFrame(frame);
      frame = 0;
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
      document.querySelectorAll<SVGSVGElement>("svg.sport-icon").forEach((icon) =>
        icon.style.removeProperty("--icon-light")
      );
    };
    document.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true, capture: true });
    root.addEventListener("pointerleave", off);
    window.addEventListener("blur", off);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", schedule, true);
      root.removeEventListener("pointerleave", off);
      window.removeEventListener("blur", off);
      off();
    };
  }, []);
  return null;
}
