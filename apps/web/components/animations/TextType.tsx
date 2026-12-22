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

export interface TextTypeProps {
  text: string | string[];
  prefix?: string;
  prefixClassName?: string;
  as?: ElementType;
  typingSpeed?: number;
  initialDelay?: number;
  pauseDuration?: number;
  deletingSpeed?: number;
  loop?: boolean;
  className?: string;
  showCursor?: boolean;
  hideCursorWhileTyping?: boolean;
  cursorCharacter?: string | ReactNode;
  cursorStyle?: "bar" | "underscore" | "block";
  cursorColor?: string;
  cursorClassName?: string;
  cursorBlinkDuration?: number;
  textColors?: string[];
  variableSpeed?: { min: number; max: number };
  onSentenceComplete?: (sentence: string, index: number) => void;
  startOnVisible?: boolean;
  reverseMode?: boolean;
  typeEffect?: "none" | "fade" | "rise";
}

export default function TextType({
  text,
  prefix = "",
  prefixClassName = "",
  as: Component = "span",
  typingSpeed = 50,
  initialDelay = 0,
  pauseDuration = 2000,
  deletingSpeed = 30,
  loop = true,
  className = "",
  showCursor = true,
  hideCursorWhileTyping = false,
  cursorCharacter,
  cursorStyle = "bar",
  cursorColor = "#064B35",
  cursorClassName = "",
  cursorBlinkDuration = 0.5,
  textColors = [],
  variableSpeed,
  onSentenceComplete,
  startOnVisible = false,
  reverseMode = false,
  typeEffect = "none",
}: TextTypeProps) {
  const textArray = useMemo(
    () => (Array.isArray(text) ? text : [text]),
    [text]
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
  const [hasInitializedPause, setHasInitializedPause] = useState<boolean>(true);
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
        { opacity: 1, y: 0, duration: 0.3, ease: "power2.out", clearProps: "transform" }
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
          timeout = setTimeout(() => {}, pauseDuration);
        } else {
          timeout = setTimeout(() => {
            setDisplayedText((prev) => prev.slice(0, -1));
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

    if (hasInitializedPause) {
      setHasInitializedPause(false);
      const startDelay = initialDelay > 0 ? initialDelay : pauseDuration;
      timeout = setTimeout(() => {
        if (textArray.length > 1) {
          setIsDeleting(true);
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
    typingSpeed,
    deletingSpeed,
    pauseDuration,
    textArray,
    currentTextIndex,
    loop,
    initialDelay,
    hasInitializedPause,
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

  return (
    <Component ref={containerRef} className={`text-type ${className}`}>
      <span className="sr-only">
        {prefix}
        {textArray[0]}
      </span>
      <span aria-hidden="true">
        {prefix && <span className={prefixClassName}>{prefix}</span>}
        <span
          ref={contentRef}
          className={`text-type__content ${
            typeEffect === "rise" ? "text-type__content--rise" : ""
          }`}
          style={activeColor ? { color: activeColor } : undefined}
        >
          {displayedText}
        </span>
        {showCursor && !prefersReducedMotion && (
          <span
            ref={cursorRef}
            className={`text-type__cursor ${cursorVariantClass} ${
              shouldHideCursor ? "text-type__cursor--hidden" : ""
            } ${cursorClassName}`}
            style={
              cursorCharacter
                ? { color: cursorColor }
                : { backgroundColor: cursorColor }
            }
          >
            {cursorCharacter ?? null}
          </span>
        )}
      </span>
    </Component>
  );
}
