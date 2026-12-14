"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { BrandMark } from "@/components/shared/BrandMark";

interface NavbarProps {
  logoFadeStyle?: CSSProperties;
  navFadeStyle?: CSSProperties;
  onVerifyClick: () => void;
}

export function Navbar({ logoFadeStyle, navFadeStyle, onVerifyClick }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {/* Logo (top-left) */}
      <Link
        href="/"
        aria-label="RxVerify home"
        className="fade flex items-center no-underline max-[820px]:!left-[20px] max-[820px]:!top-[18px] max-[820px]:!gap-[10px]"
        style={{
          position: "absolute",
          left: "calc(55 * var(--u))",
          top: "calc(22 * var(--u))",
          gap: "calc(12 * var(--u))",
          zIndex: 5,
          mixBlendMode: "difference",
          color: "var(--ink)",
          ...logoFadeStyle,
        }}
      >
        <BrandMark className="w-[calc(32*var(--u))] h-[calc(32*var(--u))] max-[820px]:!w-[28px] max-[820px]:!h-[28px]" />
        <span
          className="font-mono-code whitespace-nowrap max-[820px]:!text-[20px]"
          style={{
            fontWeight: 500,
            fontSize: "calc(24 * var(--u))",
            lineHeight: 1,
            letterSpacing: "-0.01em",
            color: "var(--ink)",
          }}
        >
          RxVerify
        </span>
      </Link>

      {/* Nav pill (top-right) */}
      <nav
        aria-label="Primary navigation"
        className="fade flex items-center max-[820px]:!right-[20px] max-[820px]:!top-[16px] max-[820px]:!h-[44px] max-[820px]:!px-[12px] max-[820px]:!gap-0"
        style={{
          position: "absolute",
          right: "calc(44 * var(--u))",
          top: "calc(16 * var(--u))",
          height: "calc(46 * var(--u))",
          gap: "calc(30 * var(--u))",
          padding: "0 calc(18 * var(--u))",
          zIndex: 5,
          border: "1px solid var(--line)",
          borderRadius: "calc(16 * var(--u))",
          background: "rgba(8, 17, 14, 0.35)",
          backdropFilter: "blur(10px)",
          fontSize: "calc(15 * var(--u))",
          color: "var(--ink)",
          ...navFadeStyle,
        }}
      >
        <button
          type="button"
          onClick={onVerifyClick}
          className="hidden min-[821px]:inline-flex items-center bg-transparent border-0 p-0 cursor-pointer whitespace-nowrap shrink-0 text-[var(--ink)] opacity-90 hover:opacity-100 transition-opacity"
          style={{ fontSize: "inherit", fontWeight: 400 }}
        >
          Verify
        </button>
        <a
          href="#how-it-works"
          className="hidden min-[821px]:inline-flex items-center no-underline whitespace-nowrap shrink-0 text-[var(--ink)] opacity-90 hover:opacity-100 transition-opacity"
        >
          How it works
        </a>
        <Link
          href="/check"
          className="hidden min-[821px]:inline-flex items-center no-underline whitespace-nowrap shrink-0 text-[var(--ink)] opacity-90 hover:opacity-100 transition-opacity"
        >
          Scan a pack
        </Link>

        {/* Burger trigger (mobile/tablet + optional quick drawer) */}
        <button
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex min-[821px]:hidden items-center justify-center bg-transparent border-0 p-0 cursor-pointer min-w-[44px] min-h-[44px] -mx-[6px]"
        >
          <span className="relative flex flex-col justify-center items-center w-[20px] h-[16px]">
            <motion.span
              animate={menuOpen ? { rotate: 45, y: 3.25 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.22 }}
              className="block w-[18px] h-[1.5px] bg-[var(--ink)] origin-center"
            />
            <motion.span
              animate={menuOpen ? { rotate: -45, y: -3.25 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.22 }}
              className="block w-[18px] h-[1.5px] bg-[var(--ink)] origin-center mt-[5px]"
            />
          </span>
        </button>
      </nav>

      {/* Slide-down mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="min-[821px]:hidden fixed inset-x-4 top-[70px] z-10 rounded-xl border border-[var(--line)] bg-[#08110E]/95 backdrop-blur-md p-4 flex flex-col gap-2 text-[var(--ink)]"
          >
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onVerifyClick();
              }}
              className="w-full text-left px-3 py-3 min-h-[44px] rounded-lg bg-transparent border-0 text-[var(--ink)] text-base font-medium hover:bg-white/10 cursor-pointer"
            >
              Verify
            </button>
            <a
              href="#how-it-works"
              onClick={() => setMenuOpen(false)}
              className="w-full px-3 py-3 min-h-[44px] rounded-lg no-underline text-[var(--ink)] text-base font-medium hover:bg-white/10"
            >
              How it works
            </a>
            <Link
              href="/check"
              onClick={() => setMenuOpen(false)}
              className="w-full px-3 py-3 min-h-[44px] rounded-lg no-underline text-[var(--ink)] text-base font-medium hover:bg-white/10"
            >
              Scan a pack
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
