"use client";

import { motion } from "motion/react";

/** Soft page transition on every navigation. Transform only — content is visible from the first frame (no LCP delay). */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ y: 14 }} animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </motion.div>
  );
}
