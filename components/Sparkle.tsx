"use client";

import ClickSpark from "@/components/ClickSpark";

/** Tiny gold star sparks wherever you tap or click (React Bits ClickSpark). */
export default function Sparkle({ children }: { children: React.ReactNode }) {
  return (
    <ClickSpark sparkColor={["#f6e3a1", "#d4af37", "#fff6d5"]} shape="star" sparkSize={9} sparkRadius={22} sparkCount={7}
      duration={500} glow={0.6} className="flex flex-1 flex-col">
      {children}
    </ClickSpark>
  );
}
