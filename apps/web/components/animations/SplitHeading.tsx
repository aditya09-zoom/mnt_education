"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

export interface SplitHeadingProps {
  as?: "h1" | "h2" | "h3" | "h4";
  id?: string;
  greenText: string;
  blackText?: string;
  goldText?: string;
  align?: "left" | "center";
  mobileCenter?: boolean | "sm" | "lg";
  showGoldLine?: boolean;
  immediate?: boolean;
  charLevelOnGold?: boolean;
  className?: string;
}

export function SplitHeading({
  as: Tag = "h2",
  id,
  greenText,
  blackText = "",
  goldText = "",
  align = "center",
  mobileCenter = false,
  showGoldLine = true,
  immediate = false,
  charLevelOnGold = false,
  className = "",
}: SplitHeadingProps) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [revealState, setRevealState] = useState<"ssr" | "pending" | "visible">(
    immediate ? "visible" : "ssr"
  );

  useEffect(() => {
    if (immediate) {
      setRevealState("visible");
      return;
    }

    const el = ref.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) {
      setRevealState("visible");
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.94) {
      setRevealState("visible");
      return;
    }

    setRevealState("pending");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealState("visible");
            observer.disconnect();
            break;
          }
        }
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -6% 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [immediate]);

  const greenWords = greenText.trim().split(/\s+/).filter(Boolean);
  const blackWords = blackText.trim().split(/\s+/).filter(Boolean);
  const goldWords = goldText.trim().split(/\s+/).filter(Boolean);

  const fullText = [greenText.trim(), blackText.trim(), goldText.trim()]
    .filter(Boolean)
    .join(" ");

  const totalWords = greenWords.length + blackWords.length + goldWords.length;
  const ruleDelayMs = Math.min(480, Math.max(160, totalWords * 42 + 60));

  const stateClass = immediate
    ? "mmt-heading-immediate"
    : revealState === "pending"
      ? "mmt-heading-pending"
      : revealState === "visible"
        ? "mmt-heading-visible"
        : "";

  let wordIdx = 0;

  const mobileAlignClass =
    align === "center"
      ? "text-center"
      : mobileCenter === "sm"
        ? "text-center sm:text-left"
        : mobileCenter
          ? "text-center lg:text-left"
          : "text-left";

  const mobileRuleClass =
    align === "center"
      ? "mmt-gold-rule--center"
      : mobileCenter === "sm"
        ? "mx-auto origin-center sm:mx-0 sm:origin-left"
        : mobileCenter
          ? "mx-auto origin-center lg:mx-0 lg:origin-left"
          : "";

  return (
    <div className={`mmt-heading-perspective ${mobileAlignClass} ${stateClass}`}>
      <Tag
        ref={ref}
        id={id}
        aria-label={fullText}
        className={`text-balance font-extrabold tracking-tight ${className}`}
      >
        <span aria-hidden="true">
          {greenWords.map((word, idx) => {
            const currentIdx = wordIdx++;
            return (
              <span key={`g-${idx}-${word}`}>
                <span
                  className="mmt-word text-mmt-green"
                  style={{ "--word-index": currentIdx } as CSSProperties}
                >
                  {word}
                </span>
                {(idx < greenWords.length - 1 ||
                  blackWords.length > 0 ||
                  goldWords.length > 0) &&
                  " "}
              </span>
            );
          })}

          {blackWords.map((word, idx) => {
            const currentIdx = wordIdx++;
            return (
              <span key={`b-${idx}-${word}`}>
                <span
                  className="mmt-word text-mmt-black"
                  style={{ "--word-index": currentIdx } as CSSProperties}
                >
                  {word}
                </span>
                {(idx < blackWords.length - 1 || goldWords.length > 0) && " "}
              </span>
            );
          })}

          {goldWords.map((word, idx) => {
            const currentIdx = wordIdx++;
            if (charLevelOnGold) {
              return (
                <span key={`au-${idx}-${word}`}>
                  <span className="inline-block whitespace-nowrap text-mmt-gold">
                    {word.split("").map((char, cIdx) => (
                      <span
                        key={`c-${cIdx}`}
                        className="mmt-word mmt-char"
                        style={
                          {
                            "--word-index": currentIdx + cIdx * 0.35,
                          } as CSSProperties
                        }
                      >
                        {char}
                      </span>
                    ))}
                  </span>
                  {idx < goldWords.length - 1 && " "}
                </span>
              );
            }
            return (
              <span key={`au-${idx}-${word}`}>
                <span
                  className="mmt-word text-mmt-gold"
                  style={{ "--word-index": currentIdx } as CSSProperties}
                >
                  {word}
                </span>
                {idx < goldWords.length - 1 && " "}
              </span>
            );
          })}
        </span>
      </Tag>

      {showGoldLine && (
        <span
          aria-hidden="true"
          className={`mmt-gold-rule mt-3 ${mobileRuleClass}`}
          style={{ "--rule-delay": ruleDelayMs } as CSSProperties}
        />
      )}
    </div>
  );
}
