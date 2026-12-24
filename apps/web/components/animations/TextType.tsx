"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
  type ElementType,
  type ReactNode,
} from "react";
import gsap from "gsap";
import "./TextType.css";

export interface TextTypeSegment {
  text: string;
  className?: string;
}

export interface TextTypeProps {
  text: string | string[];
  segments?: TextTypeSegment[];
  prefix?: string;
  prefixClassName?: string;
  prefixColor?: string;
  as?: ElementType;
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  deleteMode?: "backspace" | "word" | "instant" | string;
  mistakes?: number;
  loop?: boolean;
  className?: string;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  cursorCharacter?: string | ReactNode;
  cursorStyle?: "bar" | "underscore" | "block";
  cursorGlide?: boolean;
  cursorColor?: string;
  cursorClassName?: string;
  cursorBlinkDuration?: number;
  textColors?: string[];
  variableSpeed?: { min: number; max: number };
  onSentenceComplete?: (sentence: string, index: number) => void;
  startOnVisible?: boolean;
  reverseMode?: boolean;
  typeEffect?: "none" | "fade" | "rise";
  reserveSpace?: boolean;
}

export default function TextType({
  text,
  segments,
  prefix = "",
  prefixClassName = "",
  prefixColor = "currentColor",
  as: Component = "span",
  typingSpeed = 75,
  initialDelay = 0,
  pauseDuration = 1500,
  deletingSpeed = 50,
  deleteMode = "backspace",
  mistakes = 0,
  loop = true,
  className = "",
  showCursor = true,
  hideCursorWhileTyping = false,
  cursorCharacter,
  cursorStyle = "underscore",
  cursorGlide = true,
  cursorColor = "currentColor",
  cursorClassName = "",
  cursorBlinkDuration = 0.5,
  textColors = [],
  variableSpeed,
  onSentenceComplete,
  startOnVisible = false,
  reverseMode = false,
  typeEffect = "none",
  reserveSpace = false,
}: TextTypeProps) {
  const textArray = useMemo(() => {
    if (segments && segments.length > 0) {
      const joined = segments
        .map((s) => s.text.trim())
        .filter(Boolean)
        .join(" ");
      return [joined];
    }
    return Array.isArray(text) ? text : [text];
  }, [text, segments]);

  const longestText = useMemo(
    () =>
      textArray.reduce(
        (longest, item) => (item.length > longest.length ? item : longest),
        ""
      ),
    [textArray]
  );

  // Start with the first phrase for instant SSR/LCP and zero layout flash
  const [displayedText, setDisplayedText] = useState<string>(
    () => textArray[0] ?? ""
  );
  const [currentCharIndex, setCurrentCharIndex] = useState<number>(
    () => (textArray[0] ?? "").length
  );
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [currentTextIndex, setCurrentTextIndex] = useState<number>(0);
  const [isVisible, setIsVisible] = useState<boolean>(!startOnVisible);
  const hasInitializedPauseRef = useRef<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] =
    useState<boolean>(false);

  const containerRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);
  const cursorRef = useRef<HTMLSpanElement>(null);

  // Detect prefers-reduced-motion cleanly
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Observe visibility when startOnVisible is enabled
  useEffect(() => {
    if (!startOnVisible || !containerRef.current) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setIsVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [startOnVisible]);

  // GSAP cursor blink animation
  useEffect(() => {
    if (!showCursor || prefersReducedMotion || !cursorRef.current) return;

    const cursorEl = cursorRef.current;
    gsap.set(cursorEl, { opacity: 1 });
    const tween = gsap.to(cursorEl, {
      opacity: 0,
      duration: cursorBlinkDuration,
      repeat: -1,
      yoyo: true,
      ease: "power2.inOut",
    });

    return () => {
      tween.kill();
    };
  }, [showCursor, cursorBlinkDuration, prefersReducedMotion]);

  // Subtle GSAP entrance effect when switching to a new phrase
  useEffect(() => {
    if (
      prefersReducedMotion ||
      typeEffect === "none" ||
      !contentRef.current ||
      isDeleting ||
      currentCharIndex !== 1
    ) {
      return;
    }

    const el = contentRef.current;
    gsap.killTweensOf(el);

    if (typeEffect === "rise") {
      gsap.fromTo(
        el,
        { opacity: 0.25, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.3,
          ease: "power2.out",
          clearProps: "transform",
        }
      );
    } else if (typeEffect === "fade") {
      gsap.fromTo(
        el,
        { opacity: 0.25 },
        { opacity: 1, duration: 0.28, ease: "power2.out" }
      );
    }

    return () => {
      gsap.killTweensOf(el);
    };
  }, [currentCharIndex, isDeleting, typeEffect, prefersReducedMotion]);

  const getRandomSpeed = useCallback(() => {
    if (!variableSpeed) return typingSpeed;
    const { min, max } = variableSpeed;
    return Math.random() * (max - min) + min;
  }, [variableSpeed, typingSpeed]);

  // Keep mistakes prop explicit without lint warning (reserved for future typo mode)
  void mistakes;

  // Main typing / deleting loop
  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayedText(textArray[0] ?? "");
      return;
    }

    if (!isVisible || textArray.length === 0) return;

    let timeout: ReturnType<typeof setTimeout>;
    const currentText = textArray[currentTextIndex] ?? "";
    const processedText = reverseMode
      ? currentText.split("").reverse().join("")
      : currentText;

    const runStep = () => {
      if (isDeleting) {
        if (displayedText.length === 0) {
          setIsDeleting(false);
          if (currentTextIndex === textArray.length - 1 && !loop) {
            return;
          }
          onSentenceComplete?.(currentText, currentTextIndex);
          setCurrentTextIndex((prev) => (prev + 1) % textArray.length);
          setCurrentCharIndex(0);
          timeout = setTimeout(() => {}, 180);
        } else {
          timeout = setTimeout(() => {
            if (deleteMode === "instant") {
              setDisplayedText("");
            } else if (deleteMode === "word") {
              setDisplayedText((prev) => {
                const trimmed = prev.trimEnd();
                const lastSpace = trimmed.lastIndexOf(" ");
                return lastSpace === -1 ? "" : trimmed.slice(0, lastSpace);
              });
            } else {
              setDisplayedText((prev) => prev.slice(0, -1));
            }
          }, deletingSpeed);
        }
      } else {
        if (currentCharIndex < processedText.length) {
          timeout = setTimeout(
            () => {
              setDisplayedText(
                (prev) => prev + processedText[currentCharIndex]
              );
              setCurrentCharIndex((prev) => prev + 1);
            },
            variableSpeed ? getRandomSpeed() : typingSpeed
          );
        } else if (textArray.length > 1 || loop) {
          if (!loop && currentTextIndex === textArray.length - 1) return;
          timeout = setTimeout(() => {
            setIsDeleting(true);
          }, pauseDuration);
        }
      }
    };

    if (hasInitializedPauseRef.current) {
      hasInitializedPauseRef.current = false;
      const startDelay = initialDelay > 0 ? initialDelay : pauseDuration;
      timeout = setTimeout(() => {
        if (textArray.length > 1 || loop) {
          setIsDeleting(true);
        } else {
          runStep();
        }
      }, startDelay);
    } else {
      runStep();
    }

    return () => clearTimeout(timeout);
  }, [
    prefersReducedMotion,
    isVisible,
    currentCharIndex,
    displayedText,
    isDeleting,
    currentTextIndex,
    typingSpeed,
    deletingSpeed,
    deleteMode,
    pauseDuration,
    textArray,
    loop,
    initialDelay,
    reverseMode,
    variableSpeed,
    getRandomSpeed,
    onSentenceComplete,
  ]);

  const activeColor =
    textColors.length > 0
      ? textColors[currentTextIndex % textColors.length]
      : undefined;

  const shouldHideCursor =
    hideCursorWhileTyping &&
    (currentCharIndex < (textArray[currentTextIndex]?.length ?? 0) ||
      isDeleting);

  const cursorVariantClass = cursorCharacter
    ? ""
    : `text-type__cursor--${cursorStyle}`;

  const computeSegmentsAndActiveClass = (): {
    nodes: ReactNode;
    activeSegmentClass: string;
  } => {
    if (!segments || segments.length === 0) {
      return { nodes: displayedText, activeSegmentClass: "" };
    }

    const cleanSegments = segments
      .map((s) => ({ ...s, text: s.text.trim() }))
      .filter((s) => s.text.length > 0);

    let remaining = displayedText;
    const nodes: ReactNode[] = [];
    let activeSegmentClass = cleanSegments[0]?.className ?? "";

    cleanSegments.forEach((seg, idx) => {
      if (remaining.length === 0) return;

      // Include separating space before subsequent segments when present
      if (idx > 0) {
        if (remaining.startsWith(" ")) {
          nodes.push(" ");
          remaining = remaining.slice(1);
        } else {
          return;
        }
      }

      if (remaining.length === 0) return;
      const take = remaining.slice(0, seg.text.length);
      remaining = remaining.slice(take.length);
      if (take.length > 0 && seg.className) {
        activeSegmentClass = seg.className;
      }

      nodes.push(
        <span key={`seg-${idx}`} className={seg.className}>
          {take}
        </span>
      );
    });

    if (remaining.length > 0) {
      nodes.push(remaining);
    }

    return { nodes, activeSegmentClass };
  };

  const { nodes: renderedNodes, activeSegmentClass } =
    computeSegmentsAndActiveClass();

  const renderPlaceholderSegmentsOrText = () => {
    if (!segments || segments.length === 0) {
      return (
        <>
          {prefix}
          {longestText}
        </>
      );
    }
    return segments
      .map((s) => s.text.trim())
      .filter(Boolean)
      .join(" ");
  };

  const liveContent = (
    <>
      {prefix && (
        <span
          className={prefixClassName}
          style={prefixColor ? { color: prefixColor } : undefined}
        >
          {prefix}
        </span>
      )}
      <span
        ref={contentRef}
        className={`text-type__content ${
          typeEffect === "rise" ? "text-type__content--rise" : ""
        }`}
        style={activeColor ? { color: activeColor } : undefined}
      >
        {renderedNodes}
      </span>
      {showCursor && !prefersReducedMotion && (
        <span
          ref={cursorRef}
          className={`text-type__cursor ${cursorVariantClass} ${
            cursorGlide ? "text-type__cursor--glide" : ""
          } ${shouldHideCursor ? "text-type__cursor--hidden" : ""} ${activeSegmentClass} ${cursorClassName}`}
          style={
            cursorCharacter
              ? { color: cursorColor }
              : { backgroundColor: cursorColor }
          }
        >
          {cursorCharacter ?? null}
        </span>
      )}
    </>
  );

  return (
    <Component
      ref={containerRef}
      className={`text-type ${reserveSpace ? "text-type--reserved" : ""} ${className}`}
    >
      <span className="sr-only">
        {prefix}
        {textArray[0]}
      </span>
      {reserveSpace ? (
        <>
          <span aria-hidden="true" className="text-type__placeholder">
            {renderPlaceholderSegmentsOrText()}
            {showCursor ? cursorCharacter ?? "|" : ""}
          </span>
          <span aria-hidden="true" className="text-type__live">
            {liveContent}
          </span>
        </>
      ) : (
        <span aria-hidden="true">{liveContent}</span>
      )}
    </Component>
  );
}
