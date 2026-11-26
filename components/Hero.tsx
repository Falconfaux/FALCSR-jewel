"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import ShinyText from "@/components/ShinyText";
import Magnet from "@/components/Magnet";
import { ArrowIcon, GemIcon } from "@/components/icons";
import RotatingText from "@/components/RotatingText";
import CircularText from "@/components/CircularText";
import StarBorder from "@/components/StarBorder";
import { useIdle, useLowPower } from "@/components/motion";
import { SITE } from "@/lib/site";

// Both are WebGL and load only after the page is idle, so they never hold up the first paint.
const Ring3D = dynamic(() => import("@/components/Ring3D"), { ssr: false });
const Aurora = dynamic(() => import("@/components/Aurora"), { ssr: false });

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // As you scroll away, the copy tips back in 3D and fades into the distance.
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 32]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const y = useTransform(scrollYProgress, [0, 1], [0, -80]);
  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const auroraOpacity = useTransform(scrollYProgress, [0, 1], [0.55, 0]);
  const idle = useIdle();
  const lowPower = useLowPower();

  return (
    <section ref={ref} className="relative isolate h-[100svh] min-h-[680px] overflow-hidden">
      {/* Static aurora-like glow: what phones get, and what desktop shows until the live shader loads. */}
      <motion.div style={{ opacity: auroraOpacity }} className="absolute inset-0 -z-20 bg-[radial-gradient(60%_50%_at_30%_20%,rgba(212,175,55,.55),transparent_70%),radial-gradient(50%_45%_at_85%_15%,rgba(122,36,51,.7),transparent_70%),radial-gradient(70%_40%_at_60%_0%,rgba(92,67,15,.9),transparent_70%)]">
        {idle && !lowPower && <Aurora colorStops={["#5c430f", "#d4af37", "#7a2433"]} amplitude={0.9} blend={0.65} speed={0.5} />}
      </motion.div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_45%,rgba(212,175,55,.12),transparent_55%),linear-gradient(to_bottom,transparent_60%,#0b0908)]" />
      {idle && <div className="absolute inset-0 -z-10 animate-[fade-in_1.2s_ease-out] max-md:opacity-60"><Ring3D /></div>}

      <motion.div
        style={{ rotateX, scale, y, opacity, transformPerspective: 1200, transformOrigin: "50% 100%" }}
        className="mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pb-24 md:justify-center md:pb-0"
      >
        <div className="max-w-2xl">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.8 }}
            className="mb-6 inline-flex items-center gap-3 rounded-full border border-gold/25 bg-black/30 px-4 py-1.5 backdrop-blur">
            <span className="size-1.5 animate-pulse rounded-full bg-gold" />
            <ShinyText text={SITE.tagline} color="#c9b98a" shineColor="#fff6d5" speed={3} className="text-[10px] tracking-[0.2em] uppercase sm:text-[11px] sm:tracking-[0.3em]" />
          </motion.div>

          <h1 className="font-display text-[clamp(3rem,8vw,6.5rem)] leading-[0.95] tracking-tight">
            {/* Blur-in done in CSS so it starts on the first frame, not after JavaScript loads (this is the LCP text). */}
            <BlurWords text="Jewellery that" className="block" />
            <BlurWords text="turns heads." start={2} className="block italic" wordClassName="text-gold-grad" />
          </h1>

          <p className="mt-5 flex flex-wrap items-baseline gap-x-2 font-display text-2xl text-white/80 md:text-3xl">
            Made for
            <RotatingText
              texts={["weddings", "festivals", "sangeet nights", "everyday glow"]}
              effect="slide" rotationInterval={2600} staggerDuration={0.025} staggerFrom="first"
              mainClassName="italic text-gold" splitLevelClassName="overflow-hidden pb-1"
            />
          </p>

          <motion.p initial={{ y: 16 }} animate={{ y: 0 }} transition={{ delay: 0.3, duration: 0.9 }}
            className="mt-6 max-w-lg text-lg leading-relaxed text-white/65">
            Kundan, temple, polki and American-diamond designs — the look of fine jewellery at a price you&apos;ll love.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.9 }}
            className="mt-9 flex flex-wrap items-center gap-4">
            <Magnet padding={60} magnetStrength={4}>
              {/* A star of light travels around the button's edge (React Bits StarBorder). */}
              <StarBorder as={Link} href="/shop" radius={999} color="#fff6d5" glow={0.8} duration={4}
                backgroundColor="linear-gradient(120deg,#f6e3a1,#d4af37 45%,#b8892a)" textColor="#0b0908" borderColor="rgba(255,246,213,.35)"
                className="group px-8 py-4 text-sm shadow-[0_10px_40px_-12px_rgba(212,175,55,.6)]">
                Shop the collection <ArrowIcon className="transition group-hover:translate-x-1" />
              </StarBorder>
            </Magnet>
            <Link href="/shop?category=Sets" className="btn-ghost px-7 py-4 text-sm">Bridal sets</Link>
          </motion.div>
        </div>
      </motion.div>

      {/* Spinning seal (React Bits CircularText), desktop only. */}
      <motion.div style={{ opacity }} className="absolute right-[6%] bottom-10 hidden lg:block">
        <CircularText text="HANDPICKED ✦ IMITATION JEWELLERY ✦ " size={130} fontSize={11} letterSpacing={3} spinDuration={22}
          color="#d4af37" ring ringColor="rgba(212,175,55,.25)" onHover="speedUp">
          <GemIcon width={26} height={26} className="text-gold" />
        </CircularText>
      </motion.div>

      <motion.div style={{ opacity }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] tracking-[0.4em] text-white/40 uppercase md:flex">
        Scroll
        <span className="relative h-12 w-px overflow-hidden bg-white/15">
          <motion.span animate={{ y: ["-100%", "100%"] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-b from-transparent via-gold to-transparent" />
        </span>
      </motion.div>
    </section>
  );
}

// The gradient goes on each word: background-clip:text on a parent does not paint through animated children.
function BlurWords({ text, start = 0, className = "", wordClassName = "" }: { text: string; start?: number; className?: string; wordClassName?: string }) {
  return (
    <span className={className}>
      {text.split(" ").map((w, i) => (
        <span key={i} className={`blur-word ${wordClassName}`} style={{ animationDelay: `${(start + i) * 0.12}s` }}>{w} </span>
      ))}
    </span>
  );
}
