"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { logout } from "@/app/actions";
import { CATEGORIES, SITE, placeholderFor } from "@/lib/site";
import { cart, ui, wishlist } from "@/lib/store";
import { BagIcon, ChevronIcon, HeartIcon, InstagramIcon, SearchIcon, UserIcon, WhatsAppIcon } from "@/components/icons";
import SearchOverlay from "@/components/SearchOverlay";
import CartDrawer from "@/components/CartDrawer";
import TabBar from "@/components/TabBar";

export type NavUser = { name: string; isAdmin: boolean } | null | undefined; // undefined = still loading

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/shop", label: "Collections", mega: true },
  { href: "/shop?category=Sets", label: "Bridal" },
  { href: "/shop?sort=new", label: "New In" },
];

const open = (key: "cart" | "search" | "menu", v = true) => ui.set((s) => ({ ...s, [key]: v }));

export default function Navbar({ user }: { user: NavUser }) {
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [mega, setMega] = useState(false);
  const { menu } = ui.use();

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 24);
    setHidden(y > prev && y > 480);
    if (y > prev) setMega(false);
  });

  // Global shortcuts: ⌘K / Ctrl+K or "/" opens search, Esc closes overlays.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        open("search");
      }
      if (e.key === "Escape") ui.set({ cart: false, search: false, menu: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <motion.header
        animate={{ y: hidden && !menu ? "-110%" : "0%" }}
        transition={{ type: "spring", stiffness: 260, damping: 32 }}
        className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]"
      >
        {/* announcement */}
        <motion.div
          animate={{ height: scrolled ? 0 : "auto", opacity: scrolled ? 0 : 1 }}
          className="overflow-hidden bg-gradient-to-r from-[#3a2a12] via-[#5a4318] to-[#3a2a12] text-center text-[10px] tracking-[0.12em] text-[#f6e3a1] uppercase sm:text-[11px] sm:tracking-[0.25em]"
        >
          <p className="truncate px-4 py-2">{SITE.announcement}</p>
        </motion.div>

        <div className={`px-3 transition-[padding] duration-500 ${scrolled ? "pt-3" : "pt-0"}`}>
          <nav
            onMouseLeave={() => { setHover(null); setMega(false); }}
            className={`relative mx-auto flex items-center gap-2 border transition-all duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${
              scrolled || mega
                ? "max-w-5xl rounded-full border-white/10 bg-[#0d0a08]/70 px-3 py-2 shadow-[0_20px_60px_-20px_rgba(0,0,0,.8)] backdrop-blur-2xl backdrop-saturate-150"
                : "max-w-7xl rounded-none border-transparent px-3 py-4 md:px-6"
            }`}
          >
            {/* scroll progress */}
            <motion.span style={{ scaleX: progress }} className={`pointer-events-none absolute inset-x-6 bottom-0 h-px origin-left bg-gradient-to-r from-transparent via-gold to-transparent ${scrolled ? "opacity-100" : "opacity-0"}`} />

            <Link href="/" className="group mr-2 flex items-baseline gap-2 pl-2" aria-label={`${SITE.name} home`}>
              <span className="font-display text-[26px] leading-none text-gold-grad">Riya</span>
              <span className="hidden text-[10px] tracking-[0.45em] text-white/60 uppercase transition group-hover:text-gold sm:inline">Jewellers</span>
            </Link>

            {/* The current path is request data, so the links stream in behind their own boundary. */}
            <Suspense fallback={<DesktopLinks pathname={null} hover={hover} setHover={setHover} mega={mega} setMega={setMega} />}>
              <DesktopLinksWithPath hover={hover} setHover={setHover} mega={mega} setMega={setMega} />
            </Suspense>

            <div className="ml-auto flex items-center gap-0.5 lg:ml-0">
              <button onClick={() => open("search")} className="nav-icon group hidden w-auto gap-2 px-3 lg:flex" aria-label="Search">
                <SearchIcon />
                <kbd className="hidden rounded border border-white/15 px-1.5 text-[10px] text-white/50 xl:inline">⌘K</kbd>
              </button>
              <Link href="/wishlist" className="nav-icon relative max-lg:hidden" aria-label="Wishlist"><HeartIcon /><Badge store="wishlist" /></Link>
              <button onClick={() => open("cart")} className="nav-icon relative" aria-label="Open bag"><BagIcon /><Badge store="cart" /></button>
              <AccountMenu user={user} />
              <button onClick={() => open("menu", !menu)} className="nav-icon lg:hidden" aria-label="Menu" aria-expanded={menu}>
                <span className="relative block h-3 w-5">
                  <motion.span animate={menu ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }} className="absolute top-0 left-0 h-[1.5px] w-5 bg-current" />
                  <motion.span animate={menu ? { rotate: -45, y: -5 } : { rotate: 0, y: 0 }} className="absolute bottom-0 left-0 h-[1.5px] w-5 bg-current" />
                </span>
              </button>
            </div>

            <AnimatePresence>{mega && <MegaMenu close={() => setMega(false)} />}</AnimatePresence>
          </nav>
        </div>
      </motion.header>

      <MobileMenu user={user} />
      <TabBar />
      <SearchOverlay />
      <CartDrawer />
    </>
  );
}

type LinkState = { hover: number | null; setHover: (i: number | null) => void; mega: boolean; setMega: (v: boolean) => void };

function DesktopLinksWithPath(props: LinkState) {
  return <DesktopLinks pathname={usePathname()} {...props} />;
}

function DesktopLinks({ pathname, hover, setHover, mega, setMega }: LinkState & { pathname: string | null }) {
  const isActive = (label: string) =>
    !pathname ? false : label === "Home" ? pathname === "/" : label === "Shop" ? pathname.startsWith("/shop") || pathname.startsWith("/product") : false;
  return (
    <ul className="mx-auto hidden items-center lg:flex">
      {LINKS.map((l, i) => (
        <li key={l.label} onMouseEnter={() => { setHover(i); setMega(!!l.mega); }} className="relative">
          {hover === i && (
            <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[0.07]"
              transition={{ type: "spring", stiffness: 400, damping: 34 }} />
          )}
          <Link
            href={l.href}
            onClick={() => setMega(false)}
            className={`relative flex items-center gap-1 px-4 py-2 text-[13px] tracking-wide transition-colors ${isActive(l.label) ? "text-gold" : "text-white/75 hover:text-white"}`}
          >
            {l.label}
            {l.mega && <ChevronIcon width={14} height={14} className={`transition ${mega ? "rotate-180" : ""}`} />}
            {isActive(l.label) && <span className="absolute -bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-gold" />}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Badge({ store }: { store: "cart" | "wishlist" }) {
  const lines = cart.use();
  const wish = wishlist.use();
  const n = store === "cart" ? lines.reduce((s, l) => s + l.qty, 0) : wish.length;
  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.span key={n} initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 600, damping: 18 }}
          className="absolute top-1 right-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] leading-4 font-semibold text-black">
          {n}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

function MegaMenu({ close }: { close: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -8, rotateX: -12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} exit={{ opacity: 0, y: -8, rotateX: -8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{ transformPerspective: 900, transformOrigin: "50% 0%" }}
      className="absolute inset-x-0 top-full mt-3 hidden overflow-hidden rounded-[28px] border border-white/10 bg-[#0f0b08] p-6 shadow-2xl backdrop-blur-2xl lg:block"
    >
      <div className="grid grid-cols-[1fr_260px] gap-6">
        <div className="grid grid-cols-3 gap-3">
          {CATEGORIES.map((c, i) => (
            <motion.div key={c} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }}>
              <Link href={`/shop?category=${c}`} onClick={close} className="group flex items-center gap-3 rounded-2xl p-2 transition hover:bg-white/5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={placeholderFor(c)} alt="" className="size-14 rounded-xl object-cover transition duration-500 group-hover:scale-110" />
                <span>
                  <span className="block font-display text-lg leading-tight group-hover:text-gold">{c}</span>
                  <span className="text-xs text-white/45">Explore →</span>
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
        <Link href="/shop?category=Sets" onClick={close} className="group relative overflow-hidden rounded-2xl border border-gold/20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={placeholderFor("Sets")} alt="" className="absolute inset-0 size-full object-cover opacity-70 transition duration-700 group-hover:scale-110" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
          <span className="absolute inset-x-0 bottom-0 p-4">
            <span className="text-[10px] tracking-[0.3em] text-gold uppercase">The edit</span>
            <span className="block font-display text-2xl">Bridal sets</span>
          </span>
        </Link>
      </div>
    </motion.div>
  );
}

function AccountMenu({ user }: { user: NavUser }) {
  const [openMenu, setOpenMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!openMenu) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpenMenu(false);
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [openMenu]);

  if (user === undefined) return <span className="nav-icon"><span className="size-7 animate-pulse rounded-full bg-white/10" /></span>;
  if (!user)
    return (
      <Link href="/login" className="ml-1 hidden rounded-full border border-white/15 px-4 py-1.5 text-[13px] transition hover:border-gold hover:text-gold sm:block">
        Sign in
      </Link>
    );
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpenMenu((v) => !v)} className="nav-icon" aria-label="Account" aria-expanded={openMenu}>
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-[#f6e3a1] to-[#a37b22] font-display text-base text-black">
          {user.name.trim()[0]?.toUpperCase() ?? <UserIcon />}
        </span>
      </button>
      <AnimatePresence>
        {openMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.2 }} style={{ transformOrigin: "100% 0%" }}
            className="absolute right-0 mt-3 w-56 overflow-hidden rounded-2xl border border-white/10 bg-[#120e0a]/95 p-1.5 text-sm shadow-2xl backdrop-blur-xl"
          >
            <p className="px-3 pt-2 pb-1 text-xs text-white/45">Signed in as</p>
            <p className="truncate px-3 pb-2 font-display text-lg">{user.name}</p>
            <div className="h-px bg-white/10" />
            <MenuLink href="/account" onClick={() => setOpenMenu(false)}>My orders</MenuLink>
            <MenuLink href="/wishlist" onClick={() => setOpenMenu(false)}>Wishlist</MenuLink>
            {user.isAdmin && <MenuLink href="/admin" onClick={() => setOpenMenu(false)}>Admin panel</MenuLink>}
            <form action={logout}><button className="w-full rounded-xl px-3 py-2 text-left text-red-300/90 hover:bg-white/5">Log out</button></form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const MenuLink = ({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) => (
  <Link href={href} onClick={onClick} className="block rounded-xl px-3 py-2 hover:bg-white/5 hover:text-gold">{children}</Link>
);

function MobileMenu({ user }: { user: NavUser }) {
  const { menu } = ui.use();
  const links = [...LINKS.filter((l) => !l.mega), { href: "/wishlist", label: "Wishlist" }, user ? { href: "/account", label: "My account" } : { href: "/login", label: "Sign in" }];
  if (user?.isAdmin) links.push({ href: "/admin", label: "Admin" });
  return (
    <AnimatePresence>
      {menu && (
        <motion.div
          initial={{ clipPath: "circle(0% at 100% 0%)" }} animate={{ clipPath: "circle(150% at 100% 0%)" }} exit={{ clipPath: "circle(0% at 100% 0%)" }}
          transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-[#0b0908]/97 px-6 pt-[calc(7rem+env(safe-area-inset-top))] pb-[calc(6rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:hidden"
          data-lenis-prevent
        >
          <ul className="space-y-1">
            {links.map((l, i) => (
              <motion.li key={l.label} initial={{ opacity: 0, y: 40, rotateX: -40 }} animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }} style={{ transformPerspective: 600 }}>
                <Link href={l.href} onClick={() => open("menu", false)} className="flex items-baseline gap-4 py-1 font-display text-5xl hover:text-gold">
                  <span className="text-xs text-gold/70">0{i + 1}</span>{l.label}
                </Link>
              </motion.li>
            ))}
          </ul>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-10">
            <p className="mb-3 text-[10px] tracking-[0.3em] text-white/60 uppercase">Collections</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <Link key={c} href={`/shop?category=${c}`} onClick={() => open("menu", false)} className="chip">{c}</Link>
              ))}
            </div>
          </motion.div>
          <div className="mt-auto flex gap-3 pt-10 text-white/60">
            {SITE.whatsapp && <a href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer" className="nav-icon" aria-label="WhatsApp"><WhatsAppIcon /></a>}
            {SITE.instagram && <a href={SITE.instagram} target="_blank" rel="noreferrer" className="nav-icon" aria-label="Instagram"><InstagramIcon /></a>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
