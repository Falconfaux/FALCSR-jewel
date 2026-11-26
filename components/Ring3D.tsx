"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import * as THREE from "three";

const GOLD = { color: "#f3c766", metalness: 1, roughness: 0.16, envMapIntensity: 1.7 } as const;

/** Brilliant-cut gem: table on top, crown, girdle, pavilion to a point. */
function Gem({ lite }: { lite: boolean }) {
  const geometry = useMemo(() => {
    const profile = [[0, 0.14], [0.17, 0.14], [0.31, 0.04], [0.31, 0.0], [0, -0.28]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(profile, 16);
  }, []);
  return (
    <mesh geometry={geometry}>
      {lite ? (
        // Phones: no transmission (it renders the whole scene a second time) — a faceted mirror reads as a gem anyway.
        <meshStandardMaterial color="#fff0f4" metalness={0.6} roughness={0.05} envMapIntensity={3} flatShading />
      ) : (
        <meshPhysicalMaterial color="#fff4f6" metalness={0} roughness={0} transmission={1} thickness={0.7} ior={2.4}
          iridescence={1} iridescenceIOR={1.7} clearcoat={1} envMapIntensity={3.2} flatShading />
      )}
    </mesh>
  );
}

function Ring({ lite }: { lite: boolean }) {
  return (
    <group>
      {/* band: a torus stretched along its tube to look like a flat-sided ring */}
      <mesh scale={[1, 1, 2.3]}>
        <torusGeometry args={lite ? [1, 0.085, 32, 120] : [1, 0.085, 64, 220]} />
        <meshStandardMaterial {...GOLD} />
      </mesh>
      {/* setting */}
      <group position={[0, 1.07, 0]}>
        <mesh position={[0, 0.04, 0]} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.2, 0.03, 16, 48]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        {[0, 1, 2, 3].map((i) => {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          return (
            <mesh key={i} position={[Math.cos(a) * 0.24, 0.2, Math.sin(a) * 0.24]} rotation={[Math.sin(a) * -0.3, 0, Math.cos(a) * 0.3]}>
              <cylinderGeometry args={[0.022, 0.032, 0.36, 12]} />
              <meshStandardMaterial {...GOLD} />
            </mesh>
          );
        })}
        <group position={[0, 0.33, 0]}><Gem lite={lite} /></group>
      </group>
      {/* accent stones along the band */}
      {[-0.5, -0.25, 0.25, 0.5].map((t) => (
        <mesh key={t} position={[Math.sin(t) * 1.0, Math.cos(t) * 1.0, 0.2]} scale={0.055}>
          <icosahedronGeometry args={[1, 0]} />
          <meshPhysicalMaterial color="#ffffff" roughness={0} metalness={0.2} clearcoat={1} envMapIntensity={4} flatShading />
        </mesh>
      ))}
    </group>
  );
}

function Scene({ compact }: { compact: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    const g = ref.current;
    if (!g) return;
    const p = Math.min(window.scrollY / window.innerHeight, 1.5); // 0 at top → 1 after one screen
    const d = THREE.MathUtils.damp;
    g.rotation.y += dt * (0.35 + p * 1.2);
    g.rotation.x = d(g.rotation.x, 0.25 + state.pointer.y * 0.25 + p * 0.9, 4, dt);
    g.rotation.z = d(g.rotation.z, -0.25 - state.pointer.x * 0.25 + p * 0.4, 4, dt);
    g.position.x = d(g.position.x, compact ? 0 : 1.15 - p * 0.6, 5, dt);
    g.position.y = d(g.position.y, (compact ? 0.45 : -0.4) + p * 1.4, 5, dt);
    g.scale.setScalar(d(g.scale.x, (compact ? 0.55 : 0.9) * (1 - p * 0.3), 5, dt));
  });
  return (
    <>
      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.7}>
        <group ref={ref}><Ring lite={compact} /></group>
      </Float>
      <Sparkles count={compact ? 24 : 80} scale={[8, 5, 3]} size={2.4} speed={0.35} color="#f6d77a" opacity={0.9} />
      <Environment resolution={compact ? 64 : 256} frames={1}>
        <Lightformer form="rect" intensity={5} position={[0, 4, -1]} scale={[10, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.5} position={[-5, 1, 2]} scale={[8, 3, 1]} color="#fff1d0" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.5} position={[5, 0, 2]} scale={[8, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="ring" intensity={4} position={[0, 0, 6]} scale={3} color="#ffe2a8" target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} position={[0, -4, 1]} scale={[10, 10, 1]} color="#6b3a1e" target={[0, 0, 0]} />
      </Environment>
    </>
  );
}

export default function Ring3D() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(wrap.current!);
    const mq = matchMedia("(max-width: 767px)");
    const sync = () => setCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => { io.disconnect(); mq.removeEventListener("change", sync); };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, compact ? 1.25 : 2]}
        camera={{ position: [0, 0, 6], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        frameloop={visible ? "always" : "never"}
        aria-hidden
      >
        <Scene compact={compact} />
      </Canvas>
    </div>
  );
}
