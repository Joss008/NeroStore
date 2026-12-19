"use client";

import { useEffect, useState } from "react";

const STATIC_LINE = "Frutas, gamepasses";

const ROTATING_PHRASES = [
  "y servicios al instante.",
  "permanentes y físicos.",
  "con soporte directo.",
  "al mejor precio.",
];

function EmberText({
  text,
  startIndex = 0,
  className = "",
}: {
  text: string;
  startIndex?: number;
  className?: string;
}) {
  let charCounter = startIndex;
  const words = text.split(" ");

  return (
    <span className={className} aria-hidden="true">
      {words.map((word, wIdx) => (
        <span key={`${word}-${wIdx}`} className="inline-block whitespace-nowrap">
          {Array.from(word).map((ch, cIdx) => {
            const idx = charCounter++;
            return (
              <span
                key={`${idx}-${cIdx}`}
                className="ember-char"
                style={{ ["--i" as string]: idx }}
              >
                {ch}
              </span>
            );
          })}
          {wIdx < words.length - 1 && <span>&nbsp;</span>}
        </span>
      ))}
    </span>
  );
}

export default function HeroKineticHeadline() {
  const [phraseIndex, setPhraseIndex] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % ROTATING_PHRASES.length);
    }, 3200);

    return () => window.clearInterval(timer);
  }, []);

  const currentPhrase = ROTATING_PHRASES[phraseIndex];

  return (
    <h1
      className="font-bold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.06]"
      style={{ fontFamily: "var(--font-cormorant)" }}
    >
      <span className="sr-only">
        {STATIC_LINE} {currentPhrase}
      </span>

      <span className="text-white block">
        <EmberText text={STATIC_LINE} startIndex={0} />
      </span>

      <span className="block mt-1 -m-[0.12em] p-[0.12em] overflow-hidden">
        <span key={phraseIndex} className="inline-block text-accent">
          <EmberText
            text={currentPhrase}
            startIndex={phraseIndex === 0 ? 16 : 0}
          />
        </span>
      </span>
    </h1>
  );
}
