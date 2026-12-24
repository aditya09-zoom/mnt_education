"use client";

import type { CSSProperties } from "react";
import TextType, { type TextTypeSegment } from "./TextType";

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
  showGoldLine = true,
  immediate = false,
  className = "",
}: SplitHeadingProps) {
  const segments: TextTypeSegment[] = [
    ...(greenText.trim()
      ? [{ text: greenText.trim(), className: "text-mmt-green" }]
      : []),
    ...(blackText.trim()
      ? [{ text: blackText.trim(), className: "text-mmt-black" }]
      : []),
    ...(goldText.trim()
      ? [{ text: goldText.trim(), className: "text-mmt-gold" }]
      : []),
  ];

  const fullText = segments.map((s) => s.text).join(" ");
  const totalWords = fullText.split(/\s+/).filter(Boolean).length;
  const ruleDelayMs = Math.min(480, Math.max(160, totalWords * 42 + 60));

  return (
    <div className="mmt-heading-perspective mmt-heading-visible w-full text-center">
      <Tag
        id={id}
        aria-label={fullText}
        className={`text-balance text-center font-extrabold tracking-tight ${className}`}
      >
        <TextType
          text={[fullText]}
          segments={segments}
          typingSpeed={75}
          pauseDuration={1500}
          deletingSpeed={50}
          deleteMode="backspace"
          typeEffect="none"
          mistakes={0}
          cursorStyle="underscore"
          cursorGlide
          showCursor
          cursorColor="currentColor"
          prefixColor="currentColor"
          cursorBlinkDuration={0.5}
          cursorCharacter="_"
          prefix=""
          startOnVisible={!immediate}
          loop
          reserveSpace
        />
      </Tag>

      {showGoldLine && (
        <span
          aria-hidden="true"
          className="mmt-gold-rule mmt-gold-rule--center mt-3"
          style={{ "--rule-delay": ruleDelayMs } as CSSProperties}
        />
      )}
    </div>
  );
}

export interface HeadingTypeProps {
  as?: "h1" | "h2" | "h3" | "h4";
  id?: string;
  text: string;
  segments?: TextTypeSegment[];
  immediate?: boolean;
  className?: string;
}

export function HeadingType({
  as: Tag = "h2",
  id,
  text,
  segments,
  immediate = false,
  className = "",
}: HeadingTypeProps) {
  return (
    <Tag
      id={id}
      className={`text-balance text-center font-bold tracking-tight ${className}`}
    >
      <TextType
        text={[text]}
        segments={segments}
        typingSpeed={75}
        pauseDuration={1500}
        deletingSpeed={50}
        deleteMode="backspace"
        typeEffect="none"
        mistakes={0}
        cursorStyle="underscore"
        cursorGlide
        showCursor
        cursorColor="currentColor"
        prefixColor="currentColor"
        cursorBlinkDuration={0.5}
        cursorCharacter="_"
        prefix=""
        startOnVisible={!immediate}
        loop
        reserveSpace
      />
    </Tag>
  );
}
