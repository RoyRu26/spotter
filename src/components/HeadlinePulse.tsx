"use client";

import { useEffect } from "react";

/**
 * As the landing headline rises, a random scatter of the grid cells behind it
 * pulses blue once. Runs on the client so the scatter differs on every visit.
 * Skipped entirely for reduced motion.
 */
export function HeadlinePulse({ grid, headline, at }: { grid: string; headline: string; at: number }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const field = document.getElementById(grid);
    const text = document.getElementById(headline);
    if (!field || !text) return;

    // The glyphs' own boxes: measure the text nodes, never the full-width line blocks.
    const lines: DOMRect[] = [];
    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!node.textContent?.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      // Width from the glyphs; height from the line itself (the font's text box
      // runs well below the letters at this tight line-height).
      const line = node.parentElement!.getBoundingClientRect();
      for (const g of Array.from(range.getClientRects())) {
        lines.push(new DOMRect(g.left, line.top, g.width, line.height));
      }
    }
    // A cell counts as "behind the text" when the text covers at least a quarter of it.
    const behind = Array.from(field.children as HTMLCollectionOf<HTMLElement>).filter((cell) => {
      const r = cell.getBoundingClientRect();
      const covered = lines.reduce((sum, box) => {
        const w = Math.min(r.right, box.right) - Math.max(r.left, box.left);
        const h = Math.min(r.bottom, box.bottom) - Math.max(r.top, box.top);
        return sum + (w > 0 && h > 0 ? w * h : 0);
      }, 0);
      return covered >= 0.25 * r.width * r.height;
    });

    // The headline's rise is timed from page load; line the pulse up with it.
    const start = Math.max(0, at - performance.now());
    // Few, large cells on a phone: light more of them so the pulse still reads.
    const share = behind.length < 12 ? 0.75 : 0.5;
    const picked = behind.filter(() => Math.random() < share);
    const animations = picked.map((cell) =>
      cell.animate(
        [
          { backgroundColor: "var(--canvas)" },
          { backgroundColor: Math.random() < 0.5 ? "var(--signal)" : "rgb(47 107 255 / 0.45)", offset: 0.3 },
          { backgroundColor: "var(--canvas)" },
        ],
        { duration: 900 + Math.random() * 500, delay: start + Math.random() * 700, easing: "ease-out" },
      ),
    );
    return () => animations.forEach((a) => a.cancel());
  }, [grid, headline, at]);
  return null;
}
