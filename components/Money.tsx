"use client";

import Counter from "@/components/Counter";

/** Rupee amount whose digits roll like an odometer when it changes (React Bits Counter). */
export default function Money({ value, className = "" }: { value: number; className?: string }) {
  return (
    <span className={className} aria-label={`₹${value.toLocaleString("en-IN")}`}>
      <Counter value={value} prefix="₹" locale="en-IN" fontSize="1em" fontWeight="inherit" textColor="currentColor"
        duration={0.6} gap={0} padding={0} intro={false} />
    </span>
  );
}
