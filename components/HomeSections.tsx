"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import ScrollVelocity from "@/components/ScrollVelocity";
import CountUp from "@/components/CountUp";
import BounceCards from "@/components/BounceCards";
import ScrollStack, { ScrollStackItem } from "@/components/ScrollStack";
import ProductImage from "@/components/ProductImage";
import { ArrowIcon, ChatIcon, GemIcon, TruckIcon } from "@/components/icons";
import { SITE, imageUrl } from "@/lib/site";
import { WhenNear } from "@/components/motion";

// WebGL gallery: its code downloads only when the section scrolls near.
const CircularGallery = dynamic(() => import("@/components/CircularGallery"), { ssr: false });
import type { ProductSummary } from "@/lib/db";
import Gold from "@/components/Gold";

/* ------------------------------------------------------------------ */
/* Marquee whose speed + skew follow scroll velocity                    */
/* ------------------------------------------------------------------ */
export function StyleMarquee() {
  const line = SITE.styles.map((s) => `${s} ✦ `).join("");
  return (
    <section className="relative overflow-hidden border-y border-white/10 py-6" aria-label="Styles we carry">
      <ScrollVelocity
        texts={[line, line]}
        velocity={45}
        className="font-display font-medium italic text-gold-grad px-4"
        parallaxClassName="py-1"
        scrollerClassName="text-4xl! md:text-6xl! font-normal! md:leading-[1.2]!"
      />
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 3D cylinder of collections that rotates as you scroll               */
/* ------------------------------------------------------------------ */
export type CategoryInfo = { name: string; count: number; cover: string | null };

export function Collections3D({ cats }: { cats: CategoryInfo[] }) {
  const ref = useRef<HTMLElement>(null);
  const n = cats.length;
  const step = 360 / n;
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const rotation = useSpring(useTransform(scrollYProgress, [0, 1], [0, -(360 - step)]), { stiffness: 90, damping: 24, mass: 0.6 });
  const active = useTransform(rotation, (r) => Math.round(-r / step));

  return (
    <section ref={ref} style={{ "--n": n } as React.CSSProperties} className="relative h-[calc(var(--n)*38svh)] md:h-[calc(var(--n)*55vh)]" aria-label="Collections">
      <div className="sticky top-0 flex h-[100svh] flex-col items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_60%,rgba(212,175,55,.10),transparent_60%)]" />
        <div className="relative z-10 mb-10 text-center md:mb-14">
          <p className="eyebrow">Explore</p>
          <h2 className="font-display text-5xl md:text-7xl">Our <Gold>collections</Gold></h2>
        </div>

        <div className="relative [perspective:1600px] [--r:250px] md:[--r:400px]">
          <div className="[transform-style:preserve-3d] [transform:translateZ(calc(var(--r)*-1))]">
            <motion.div style={{ rotateY: rotation }} className="relative h-[330px] w-[230px] [transform-style:preserve-3d] md:h-[430px] md:w-[300px]">
              {cats.map((c, i) => <CollectionCard key={c.name} c={c} angle={i * step} rotation={rotation} />)}
            </motion.div>
          </div>
        </div>

        <Dots n={n} active={active} names={cats.map((c) => c.name)} />
      </div>
    </section>
  );
}

function CollectionCard({ c, angle, rotation }: { c: CategoryInfo; angle: number; rotation: MotionValue<number> }) {
  // Faces toward the viewer are bright; those turning away dim and blur slightly.
  const facing = useTransform(rotation, (r) => Math.cos(((angle + r) * Math.PI) / 180));
  const opacity = useTransform(facing, [-1, 0, 1], [0.15, 0.35, 1]);
  const pointerEvents = useTransform(facing, (f) => (f > 0.8 ? "auto" : "none"));
  return (
    // Opacity only (no per-frame blur filter): blur on six moving cards is too costly for phones.
    <motion.div style={{ opacity, pointerEvents, transform: `rotateY(${angle}deg) translateZ(var(--r))` }} className="absolute inset-0">
      <Link href={`/shop?category=${c.name}`} className="group relative block size-full overflow-hidden rounded-[28px] border border-gold/20 bg-[#120d09] shadow-[0_30px_80px_-30px_rgba(0,0,0,.9)]">
        <ProductImage src={c.cover} category={c.name} alt={c.name} className="absolute inset-0 size-full transition duration-700 group-hover:scale-110" sizes="300px" />
        <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 p-6">
          <span className="text-[10px] tracking-[0.3em] text-gold uppercase">{c.count} {c.count === 1 ? "design" : "designs"}</span>
          <span className="mt-1 flex items-center justify-between font-display text-3xl md:text-4xl">
            {c.name}
            <ArrowIcon className="transition group-hover:translate-x-1" />
          </span>
        </span>
      </Link>
    </motion.div>
  );
}

function Dots({ n, active, names }: { n: number; active: MotionValue<number>; names: string[] }) {
  const [i, setI] = useState(0);
  useMotionValueEvent(active, "change", (v) => setI(Math.max(0, Math.min(n - 1, v))));
  return (
    <div className="relative z-10 mt-12 flex flex-col items-center gap-3">
      <motion.p key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="text-xs tracking-[0.3em] text-white/50 uppercase">
        {names[i]}
      </motion.p>
      <div className="flex gap-2">
        {Array.from({ length: n }).map((_, k) => (
          <span key={k} className={`h-1 rounded-full transition-all duration-500 ${k === i ? "w-8 bg-gold" : "w-2 bg-white/20"}`} />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Banner that swings up from a 3D tilt as it scrolls in               */
/* ------------------------------------------------------------------ */
export function BridalBanner({ images }: { images: string[] }) {
  const router = useRouter();
  const openBridal = () => router.push("/shop?category=Sets");
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const rotateX = useTransform(scrollYProgress, [0, 1], [38, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.78, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], [80, 32]);
  const fanY = useTransform(scrollYProgress, [0, 1], [60, 0]);

  return (
    <section ref={ref} className="px-4 py-12 md:px-8 md:py-16 [perspective:1400px]">
      <motion.div style={{ rotateX, scale, borderRadius: radius, transformOrigin: "50% 100%" }}
        className="relative mx-auto flex min-h-[78svh] max-w-7xl flex-col-reverse items-center justify-end overflow-hidden border border-gold/20 bg-[radial-gradient(ellipse_at_75%_50%,rgba(212,175,55,.16),transparent_60%),#120d09] md:flex-row md:items-end md:justify-between">
        <div className="relative max-w-xl self-start p-8 md:self-end md:p-16">
          <p className="eyebrow">The bridal edit</p>
          <h2 className="font-display text-5xl leading-[0.95] md:text-7xl">Made for your <Gold>big day</Gold></h2>
          <p className="mt-5 text-white/65">Statement necklace sets, matching jhumkas and bangles — everything for the bride and the bridesmaids.</p>
          <Link href="/shop?category=Sets" className="btn-gold mt-8 inline-flex items-center gap-2">Shop bridal sets <ArrowIcon /></Link>
        </div>
        {/* A fanned deck of bridal pieces that bounces in and spreads on hover (React Bits BounceCards). */}
        <motion.div style={{ y: fanY }} className="relative mt-10 md:mt-0 md:mr-10 md:self-center">
          <div className="md:hidden">
            <BounceCards images={images} containerWidth={320} containerHeight={230} cardSize={140} spread={52} pushDistance={70}
              borderWidth={3} borderColor="#d4af37" radius={18} onCardClick={openBridal} />
          </div>
          <div className="hidden md:block">
            <BounceCards images={images} containerWidth={560} containerHeight={420} cardSize={230} spread={95} pushDistance={150}
              borderWidth={4} borderColor="#d4af37" radius={24} onCardClick={openBridal} />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* WebGL curved gallery (drag / swipe)                                 */
/* ------------------------------------------------------------------ */
export function Gallery({ products }: { products: ProductSummary[] }) {
  const router = useRouter();
  const [active, setActive] = useState(0);
  const items = products.map((p) => ({ image: imageUrl(p.photos[0], p.category), text: p.name, alt: p.name }));
  if (items.length < 3) return null;
  return (
    <section className="py-16" aria-label="Gallery">
      <div className="mx-auto mb-6 flex max-w-7xl items-end justify-between px-6">
        <div>
          <p className="eyebrow">The gallery</p>
          <h2 className="font-display text-5xl md:text-6xl">Drag to <Gold>explore</Gold></h2>
        </div>
        <p className="hidden max-w-xs text-sm text-white/50 md:block">Drag or swipe through the collection. Tap the centre piece to open it.</p>
      </div>
      <WhenNear className="h-[460px] md:h-[620px]">
        <CircularGallery
          items={items}
          bend={2.2}
          textColor="#f3e2b0"
          borderRadius={0.06}
          font="500 20px Georgia, serif"
          gap={0.45}
          scrollEase={0.06}
          autoScroll={0.6}
          openOnClick={false}
          onActiveChange={setActive}
          onItemClick={(_, i) => i === active && router.push(`/product/${products[i].id}`)}
        />
      </WhenNear>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Real numbers from the shop + promises                                */
/* ------------------------------------------------------------------ */
export function Stats({ designs, collections, from }: { designs: number; collections: number; from: number }) {
  const icons = [TruckIcon, GemIcon, ChatIcon];
  return (
    <section className="mx-auto max-w-7xl px-6 py-24">
      <div className="grid gap-10 border-y border-white/10 py-14 md:grid-cols-3">
        {[
          { n: designs, label: "Designs in store" },
          { n: collections, label: "Collections" },
          { n: from, label: "Prices starting at", prefix: "₹" },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: i * 0.1, duration: 0.8 }} className="text-center">
            <div className="font-display text-6xl text-gold-grad md:text-7xl">
              <CountUp to={s.n} prefix={s.prefix} separator="," duration={2} />
            </div>
            <p className="mt-2 text-xs tracking-[0.3em] text-white/45 uppercase">{s.label}</p>
          </motion.div>
        ))}
      </div>
      <h2 className="mt-24 mb-4 text-center font-display text-5xl md:text-6xl">Our <Gold>promise</Gold></h2>
      {/* Cards pin and stack as you scroll (React Bits ScrollStack); page scroll stays native/Lenis. */}
      <ScrollStack useWindowScroll smoothScroll={false} stackPosition="22%" itemDistance={90} itemStackDistance={26}
        baseScale={0.88} itemScale={0.035} dimAmount={0.35} className="mx-auto max-w-3xl">
        {SITE.promises.map((p, i) => {
          const Icon = icons[i % icons.length];
          return (
            <ScrollStackItem key={p.title}
              itemClassName="h-64! md:h-72! border border-gold/25 bg-[radial-gradient(ellipse_at_85%_15%,rgba(212,175,55,.22),transparent_55%),linear-gradient(160deg,#1c150d,#0f0b08)]! text-[#f5efe6]! p-8! md:p-12! flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Icon width={34} height={34} className="text-gold" />
                <span className="font-display text-5xl text-white/15">0{i + 1}</span>
              </div>
              <div>
                <h3 className="font-display text-3xl md:text-4xl">{p.title}</h3>
                <p className="mt-2 text-white/65">{p.text}</p>
              </div>
            </ScrollStackItem>
          );
        })}
      </ScrollStack>
    </section>
  );
}
