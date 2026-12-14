"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { HeroCapsule } from "./HeroCapsule";
import { Loader } from "./Loader";
import { Navbar } from "./Navbar";
import { VerifyForm } from "./VerifyForm";

function SqArrowIcon() {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
      <path d="M6 14 14 6M7 6h7v7" stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const WORD_DELAYS_MS = [1450, 1750, 1950, 2100, 2250, 2450, 2600];

export function Hero() {
  const verifyInputRef = useRef<HTMLInputElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [started, setStarted] = useState(false);
  const [loaderCollapsing, setLoaderCollapsing] = useState(false);
  const [loaderVisible, setLoaderVisible] = useState(true);
  const [wordsRevealed, setWordsRevealed] = useState(false);
  const [uiRevealed, setUiRevealed] = useState(false);
  const [ruleRevealed, setRuleRevealed] = useState(false);
  const [capsuleActive, setCapsuleActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setReducedMotion(true);
      setStarted(true);
      setLoaderVisible(false);
      setWordsRevealed(true);
      setUiRevealed(true);
      setRuleRevealed(true);
      setCapsuleActive(true);
    }
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      document.documentElement.classList.remove("js-intro");
      return;
    }

    document.documentElement.classList.add("js-intro");
    let hasStarted = false;
    const timers: number[] = [];

    const beginIntro = () => {
      if (hasStarted) return;
      hasStarted = true;
      setStarted(true);

      // 1050ms: Loader collapses downward + capsule animation begins
      timers.push(
        window.setTimeout(() => {
          setLoaderCollapsing(true);
          setCapsuleActive(true);
        }, 1050),
      );

      // Remove loader after collapse completes (1050 + 600ms)
      timers.push(
        window.setTimeout(() => {
          setLoaderVisible(false);
        }, 1680),
      );

      // Trigger headline words & UI elements & divider transitions
      timers.push(
        window.setTimeout(() => {
          setWordsRevealed(true);
          setUiRevealed(true);
          setRuleRevealed(true);
        }, 50),
      );

      // Clean up js-intro once the last animation finishes (2600 + 700ms = 3300ms)
      timers.push(
        window.setTimeout(() => {
          document.documentElement.classList.remove("js-intro");
        }, 3400),
      );
    };

    const fontRace = Promise.race([
      document.fonts?.ready ?? Promise.resolve(),
      new Promise<void>((resolve) => window.setTimeout(resolve, 1200)),
    ]);
    void fontRace.then(beginIntro);

    const failsafe = window.setTimeout(beginIntro, 2500);
    timers.push(failsafe);

    return () => {
      timers.forEach((id) => window.clearTimeout(id));
      document.documentElement.classList.remove("js-intro");
    };
  }, [reducedMotion]);

  const wordStyle = (index: number): CSSProperties => {
    if (reducedMotion) return {};
    return {
      transform: started && wordsRevealed ? "translateY(0)" : "translateY(112%)",
      transition: `transform 700ms var(--ease) ${WORD_DELAYS_MS[index]}ms`,
    };
  };

  // UI stagger: logo (0), nav (1), inline card (2), pack card (3), stat 1 (4), separator (5), stat 2 (6), copy (7), verify form (8)
  const fadeStyle = (index: number): CSSProperties => {
    if (reducedMotion) return {};
    const delay = 1700 + index * 80;
    return {
      opacity: started && uiRevealed ? 1 : 0,
      transform: started && uiRevealed ? "translateY(0)" : "translateY(14px)",
      transition: `opacity 800ms var(--ease) ${delay}ms, transform 800ms var(--ease) ${delay}ms`,
    };
  };

  const ruleStyle: CSSProperties = reducedMotion
    ? {}
    : {
        transform: started && ruleRevealed ? "scaleX(1)" : "scaleX(0)",
        transition: "transform 900ms var(--ease-io) 2050ms",
      };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  };

  const focusVerifyInput = () => {
    verifyInputRef.current?.focus();
    verifyInputRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
  };

  return (
    <>
      <Loader collapsing={loaderCollapsing} visible={loaderVisible} />

      <section className="hero" aria-label="Medicine verification hero">
        <HeroCapsule active={capsuleActive} />
        <div className="hero-shade" aria-hidden="true" />

        <Navbar logoFadeStyle={fadeStyle(0)} navFadeStyle={fadeStyle(1)} onVerifyClick={focusVerifyInput} />

        {/* Headline (difference blend) */}
        <h1 className="hero-head" aria-label="Verify every medicine before you take it.">
          <span className="hl-line">
            <span className="w">
              <span style={{ color: "var(--mint)", ...wordStyle(0) }}>Verify</span>
            </span>
          </span>
          <span className="hl-line hl-line-2">
            <span className="w">
              <span style={wordStyle(1)}>Every</span>
            </span>
            <span className="sp" aria-hidden="true" />
            <span className="w">
              <span style={wordStyle(2)}>Medicine</span>
            </span>
            <span className="sp" aria-hidden="true" />
            <span className="w">
              <span style={wordStyle(3)}>Before</span>
            </span>
          </span>
          <span className="hl-line">
            <span className="w">
              <span style={wordStyle(4)}>You</span>
            </span>
            <span className="sp" aria-hidden="true" />
            <span className="w">
              <span style={wordStyle(5)}>Take</span>
            </span>
            <span className="sp" aria-hidden="true" />
            <span className="w">
              <span style={wordStyle(6)}>It.</span>
            </span>
          </span>
        </h1>

        {/* Inline card (right of line 3 on desktop, above form on mobile) */}
        <div
          className="fade flex items-center overflow-hidden max-[820px]:!left-[20px] max-[820px]:!right-[20px] max-[820px]:!top-auto max-[820px]:!bottom-[230px] max-[820px]:!w-auto max-[820px]:!h-[72px] max-[820px]:!rounded-[10px]"
          style={{
            position: "absolute",
            left: "calc(645 * var(--u))",
            top: "calc(473 * var(--u))",
            width: "calc(330 * var(--u))",
            height: "calc(76 * var(--u))",
            zIndex: 4,
            border: "1px solid var(--line)",
            borderRadius: "calc(10 * var(--u))",
            background: "rgba(8, 17, 14, 0.3)",
            backdropFilter: "blur(8px)",
            paddingRight: "calc(12 * var(--u))",
            ...fadeStyle(2),
          }}
        >
          {/* CSS-drawn miniature medicine pack */}
          <div
            role="img"
            aria-label="Where the number is printed on a pack"
            className="shrink-0 h-full flex items-center justify-center bg-[#0C1914] border-r border-[var(--line)] max-[820px]:!w-[86px]"
            style={{ width: "calc(100 * var(--u))" }}
          >
            <div className="w-[74%] h-[68%] rounded-[4px] border border-[rgba(238,245,241,0.28)] bg-[#13261F] p-1.5 flex flex-col justify-between">
              <div className="h-[3px] w-7 bg-[rgba(238,245,241,0.35)] rounded-full" />
              <div className="border border-dashed border-[var(--mint)] rounded-[3px] px-1 py-0.5 text-center">
                <span className="font-mono-code block text-[8px] leading-none text-[var(--mint)] tracking-wider">
                  REG. NO.
                </span>
              </div>
            </div>
          </div>

          <div
            className="flex-1 min-w-0 text-[var(--ink)] max-[820px]:!text-[13px] max-[820px]:!pl-[12px]"
            style={{
              paddingLeft: "calc(14 * var(--u))",
              fontSize: "calc(15 * var(--u))",
              lineHeight: 1.47,
            }}
          >
            Where’s the number?
            <br />
            Near the batch no.
          </div>

          <button
            type="button"
            onClick={() => scrollToSection("find")}
            aria-label="Go to where to find the number"
            className="sq max-[820px]:!w-[44px] max-[820px]:!h-[44px] max-[820px]:!rounded-[7px]"
            style={{
              width: "calc(50 * var(--u))",
              height: "calc(50 * var(--u))",
            }}
          >
            <SqArrowIcon />
          </button>
        </div>

        {/* Horizontal divider */}
        <div className="hero-rule rule" style={ruleStyle} aria-hidden="true" />

        {/* Pack card (bottom-left on desktop, hidden on mobile) */}
        <div
          role="img"
          aria-label="Medicine pack showing its registration number"
          className="fade hidden min-[821px]:flex items-center justify-center overflow-hidden bg-[#0E1E18] border border-[var(--line)]"
          style={{
            position: "absolute",
            left: "calc(44 * var(--u))",
            bottom: "calc(68 * var(--u))",
            width: "calc(160 * var(--u))",
            height: "calc(160 * var(--u))",
            borderRadius: "calc(12 * var(--u))",
            zIndex: 4,
            ...fadeStyle(3),
          }}
        >
          <div
            className="w-[78%] h-[62%] rounded-[6px] border border-[rgba(238,245,241,0.3)] bg-[#142921] p-2.5 flex flex-col justify-between shadow-lg"
            style={{ transform: "rotate(-8deg)" }}
          >
            <div className="flex items-center justify-between">
              <span className="h-[4px] w-8 rounded-full bg-[rgba(238,245,241,0.4)]" />
              <span className="h-[4px] w-4 rounded-full bg-[var(--mint)] opacity-60" />
            </div>
            <div className="border border-dashed border-[var(--mint)] rounded-[4px] px-1.5 py-1 bg-[#08110E]/70">
              <div className="font-mono-code text-[8px] text-[var(--muted)] leading-tight">NAFDAC Reg. No.</div>
              <div className="font-mono-code text-[11px] font-medium text-[var(--mint)] leading-tight mt-0.5">
                A4-1234
              </div>
            </div>
          </div>
        </div>

        {/* Stat 1 */}
        <div
          className="fade max-[820px]:!left-[20px] max-[820px]:!bottom-[24px] max-[820px]:!w-[44vw]"
          style={{
            position: "absolute",
            left: "calc(247 * var(--u))",
            bottom: "calc(49 * var(--u))",
            width: "calc(170 * var(--u))",
            zIndex: 4,
            ...fadeStyle(4),
          }}
        >
          <div
            className="font-mono-code text-[var(--ink)] max-[820px]:!text-[24px]"
            style={{ fontWeight: 300, fontSize: "calc(38 * var(--u))", lineHeight: 1 }}
          >
            XX-XXXX
          </div>
          <div
            className="font-mono-code text-[var(--muted)] max-[820px]:!text-[11px] max-[820px]:!mt-[6px]"
            style={{
              fontSize: "calc(13 * var(--u))",
              letterSpacing: "0.04em",
              marginTop: "calc(10 * var(--u))",
            }}
          >
            NUMBER FORMAT
          </div>
          <p
            className="hidden min-[821px]:block m-0 text-[var(--ink)]"
            style={{
              fontSize: "calc(15 * var(--u))",
              lineHeight: 1.5,
              marginTop: "calc(14 * var(--u))",
            }}
          >
            Letter and digit,
            <br />
            dash, then digits.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection("find")}
            aria-label="Number format"
            className="sq hidden min-[821px]:grid"
            style={{
              width: "calc(34 * var(--u))",
              height: "calc(34 * var(--u))",
              marginTop: "calc(14 * var(--u))",
            }}
          >
            <SqArrowIcon />
          </button>
        </div>

        {/* Vertical separator */}
        <div
          className="fade hidden min-[821px]:block"
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "calc(427 * var(--u))",
            bottom: "calc(100 * var(--u))",
            width: "1px",
            height: "calc(90 * var(--u))",
            background: "var(--line)",
            zIndex: 4,
            ...fadeStyle(5),
          }}
        />

        {/* Stat 2 */}
        <div
          className="fade max-[820px]:!left-[52vw] max-[820px]:!bottom-[24px] max-[820px]:!w-[42vw]"
          style={{
            position: "absolute",
            left: "calc(459 * var(--u))",
            bottom: "calc(49 * var(--u))",
            width: "calc(170 * var(--u))",
            zIndex: 4,
            ...fadeStyle(6),
          }}
        >
          <div
            className="font-mono-code text-[var(--ink)] max-[820px]:!text-[24px]"
            style={{ fontWeight: 300, fontSize: "calc(38 * var(--u))", lineHeight: 1 }}
          >
            4
          </div>
          <div
            className="font-mono-code text-[var(--muted)] max-[820px]:!text-[11px] max-[820px]:!mt-[6px]"
            style={{
              fontSize: "calc(13 * var(--u))",
              letterSpacing: "0.04em",
              marginTop: "calc(10 * var(--u))",
            }}
          >
            POSSIBLE RESULTS
          </div>
          <p
            className="hidden min-[821px]:block m-0 text-[var(--ink)]"
            style={{
              fontSize: "calc(15 * var(--u))",
              lineHeight: 1.5,
              marginTop: "calc(14 * var(--u))",
            }}
          >
            Match, warning,
            <br />
            mismatch or not found.
          </p>
          <button
            type="button"
            onClick={() => scrollToSection("results-key")}
            aria-label="Possible results"
            className="sq hidden min-[821px]:grid"
            style={{
              width: "calc(34 * var(--u))",
              height: "calc(34 * var(--u))",
              marginTop: "calc(14 * var(--u))",
            }}
          >
            <SqArrowIcon />
          </button>
        </div>

        {/* Body copy */}
        <p
          className="fade hidden min-[821px]:block m-0 text-[var(--ink)]"
          style={{
            position: "absolute",
            left: "calc(690 * var(--u))",
            bottom: "calc(150 * var(--u))",
            width: "calc(330 * var(--u))",
            fontSize: "calc(17 * var(--u))",
            lineHeight: 1.65,
            zIndex: 4,
            ...fadeStyle(7),
          }}
        >
          <u style={{ textUnderlineOffset: "0.2em", textDecorationThickness: "1px" }}>
            Name, maker and expiry checked against the register
          </u>{" "}
          before the first dose.
        </p>

        {/* Verify form */}
        <VerifyForm fadeStyle={fadeStyle(8)} inputRef={verifyInputRef} />
      </section>
    </>
  );
}
