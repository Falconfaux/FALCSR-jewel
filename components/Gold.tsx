import GradientText from "@/components/GradientText";

const GOLD = ["#a87a22", "#f6e3a1", "#d4af37", "#fff6d5", "#b8892a"];

/** Animated gold accent for headline words (React Bits GradientText). */
export default function Gold({ children, className = "italic" }: { children: React.ReactNode; className?: string }) {
  return <GradientText colors={GOLD} animationSpeed={7} className={className}>{children}</GradientText>;
}
