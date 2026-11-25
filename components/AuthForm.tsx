"use client";

import Link from "next/link";
import { useActionState } from "react";
import { motion } from "motion/react";
import { login, register } from "@/app/actions";
import { placeholderFor } from "@/lib/site";

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next: string }) {
  const [state, action, pending] = useActionState(mode === "login" ? login : register, undefined);
  const isLogin = mode === "login";
  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.02] md:grid-cols-2">
      <div className="relative hidden min-h-[560px] md:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={placeholderFor(isLogin ? "Sets" : "Earrings")} alt="" className="absolute inset-0 size-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-10">
          <p className="eyebrow">Riya Jewellers</p>
          <p className="font-display text-4xl leading-tight">{isLogin ? "Welcome back to your sparkle." : "Join for faster checkout & order tracking."}</p>
        </div>
      </div>
      <motion.form action={action} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col justify-center space-y-5 p-8 md:p-12">
        <div>
          <h1 className="font-display text-5xl">{isLogin ? "Sign in" : "Create account"}</h1>
          <p className="mt-2 text-sm text-white/50">{isLogin ? "Good to see you again." : "It takes less than a minute."}</p>
        </div>
        <input type="hidden" name="next" value={next} />
        {!isLogin && <label className="block"><span className="label">Name</span><input name="name" required className="input" autoComplete="name" /></label>}
        <label className="block"><span className="label">Email</span><input name="email" type="email" required className="input" autoComplete="email" /></label>
        <label className="block"><span className="label">Password</span>
          <input name="password" type="password" required minLength={isLogin ? undefined : 8} className="input"
            autoComplete={isLogin ? "current-password" : "new-password"} placeholder={isLogin ? "" : "At least 8 characters"} />
        </label>
        {state?.error && <p className="rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-sm text-red-300">{state.error}</p>}
        <button disabled={pending} className="btn-gold w-full py-4">{pending ? "Please wait…" : isLogin ? "Sign in" : "Create account"}</button>
        <p className="text-center text-sm text-white/55">
          {isLogin ? "New here? " : "Already have an account? "}
          <Link href={`/${isLogin ? "register" : "login"}?next=${encodeURIComponent(next)}`} className="text-gold hover:underline">
            {isLogin ? "Create an account" : "Sign in"}
          </Link>
        </p>
      </motion.form>
    </div>
  );
}
