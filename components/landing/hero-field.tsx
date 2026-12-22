"use client";

import { useEffect, useState } from "react";

const GRID_COLUMNS = 11;
const TOTAL_CELLS = GRID_COLUMNS * GRID_COLUMNS;
const INITIAL_STEP = 14;

export function HeroField() {
  const [step, setStep] = useState(INITIAL_STEP);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const interval = window.setInterval(() => {
      setStep((current) => (current + 1) % TOTAL_CELLS);
    }, 90);

    return () => window.clearInterval(interval);
  }, []);

  const column = Math.floor((step % TOTAL_CELLS) / GRID_COLUMNS);
  const inColumn = step % GRID_COLUMNS;
  const row = column % 2 === 1 ? GRID_COLUMNS - 1 - inColumn : inColumn;
  const activeIndex = row * GRID_COLUMNS + column;

  return (
    <div className="flex flex-col items-center" aria-hidden="true">
      <div className="hx-orbit relative grid grid-cols-[repeat(11,3px)] gap-[9px] rounded-[10px] border border-[#2A2A27] bg-[#141412] p-[14px] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
        {Array.from({ length: TOTAL_CELLS }, (_, index) => (
          <span
            key={index}
            className={
              index === activeIndex
                ? "h-[3px] w-[3px] rounded-[1px] bg-[#D97706] shadow-[0_0_7px_2px_rgba(217,119,6,0.4)] transition-colors duration-100"
                : "h-[3px] w-[3px] rounded-[1px] bg-[#2E2E2A] transition-colors duration-300"
            }
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 font-mono text-[10px] tracking-[0.12em] text-[#9A9993] uppercase">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
          Core ready
        </span>
        <span className="text-[#44443F]">/</span>
        <span>LAN only</span>
        <span className="text-[#44443F]">/</span>
        <span>Guard armed</span>
      </div>
    </div>
  );
}
