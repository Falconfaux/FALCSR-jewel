"use client";

import dynamic from "next/dynamic";
import { WhenNear, useIdle, useLowPower } from "@/components/motion";

// React Bits WebGL backgrounds. Code downloads only when needed; phones / data-saver get a static glow instead.
const Silk = dynamic(() => import("@/components/Silk"), { ssr: false });
const LightRays = dynamic(() => import("@/components/LightRays"), { ssr: false });

const fadeEdges = "[mask-image:radial-gradient(ellipse_at_center,#000_35%,transparent_75%)]";

/** Gold satin folds behind a section. */
export function SilkBackdrop() {
  const low = useLowPower();
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 -z-10 ${fadeEdges}`}>
      {low ? (
        <div className="size-full bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,.14),transparent_70%)]" />
      ) : (
        <WhenNear className="size-full opacity-45" margin="200px">
          <Silk color="#5a4318" sheenColor="#f6d77a" speed={0.6} scale={1.1} noiseIntensity={0.8} rotation={0.2} />
        </WhenNear>
      )}
    </div>
  );
}

/** Soft gold light rays falling from the top of a page header. */
export function RaysBackdrop() {
  const idle = useIdle();
  const low = useLowPower();
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[75svh] [mask-image:linear-gradient(to_bottom,#000_40%,transparent)]">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_-10%,rgba(246,215,122,.18),transparent_60%)]" />
      {idle && !low && (
        <LightRays raysOrigin="top-center" raysColor="#f6d77a" raysSpeed={0.6} lightSpread={0.9} rayLength={1.4}
          followMouse mouseInfluence={0.08} noiseAmount={0.05} opacity={0.75} className="absolute inset-0" />
      )}
    </div>
  );
}
