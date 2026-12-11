"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const CELEBRATION_MS = 3000;

/** Pantalla completa que anuncia que el sorteo empezó; avisa con onDone al terminar. */
export function DrawStartOverlay({ onDone }: { onDone: () => void }) {
  const [mounted, setMounted] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
    setReduceMotion(reduce);
    setMounted(true);

    if (reduce) {
      onDone();
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = setTimeout(onDone, CELEBRATION_MS);
    return () => {
      document.body.style.overflow = previousOverflow;
      clearTimeout(id);
    };
  }, [onDone]);

  if (!mounted || reduceMotion) return null;

  return createPortal(
    <div className="fixed inset-0 z-[200] flex min-h-[100dvh] flex-col items-center justify-center gap-7 bg-negro px-5 text-center">
      <div
        className="flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#EDD39A,#C9A45C_55%,#8C6A2E)] text-4xl text-[#4E1220] shadow-[0_10px_30px_rgba(201,164,92,.5)]"
        style={{ animation: "starPulse 1.4s ease-in-out infinite" }}
      >
        ✦
      </div>
      <h1 className="font-serif text-3xl font-medium text-marfil">¡El sorteo ha comenzado!</h1>
      <div className="h-1.5 w-full max-w-[280px] overflow-hidden rounded-full bg-marfil/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#B8924A] to-[#E7CB8C]"
          style={{ animation: "bar 3s linear forwards" }}
        />
      </div>
    </div>,
    document.body,
  );
}
