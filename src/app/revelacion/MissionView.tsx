"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { ROMAN } from "@/lib/content";
import type { MissionResult } from "@/lib/types";

type EnvState = "closed" | "opening" | "letter" | "open";
const ENVELOPE_KEY = "mas_envelope_opened";

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

export function MissionView({ mission }: { mission: MissionResult }) {
  const [envState, setEnvState] = useState<EnvState>("closed");

  useEffect(() => {
    try {
      if (localStorage.getItem(ENVELOPE_KEY) === "1") setEnvState("open");
    } catch {
      // Si localStorage falla (modo privado, cuotas), simplemente se vuelve a mostrar el sobre cerrado.
    }
  }, []);

  function reveal() {
    if (prefersReducedMotion()) {
      setEnvState("open");
      try {
        localStorage.setItem(ENVELOPE_KEY, "1");
      } catch {
        // No pasa nada si no se puede recordar: solo se repetirá la próxima visita.
      }
      return;
    }
    setEnvState("opening");
    setTimeout(() => setEnvState("letter"), 400);
    setTimeout(() => {
      setEnvState("open");
      try {
        localStorage.setItem(ENVELOPE_KEY, "1");
      } catch {
        // No pasa nada si no se puede recordar: solo se repetirá la próxima visita.
      }
    }, 1300);
  }

  function replay() {
    setEnvState("closed");
  }

  if (!mission.ready) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-serif text-3xl">Tu misión está en camino</h1>
        <p className="text-[#D9D2C3]">
          El sorteo ya terminó, pero tu asignación aún no aparece. Avísale a quien organiza.
        </p>
      </div>
    );
  }

  const { wishes } = mission;

  if (envState !== "open") {
    return (
      <div className="flex flex-col items-center gap-9 px-5 py-16 pb-20 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Tu sobre ha llegado</span>
        <h1 className="max-w-[320px] font-serif text-4xl font-medium leading-tight">
          Hay alguien esperando tu sorpresa
        </h1>

        <div className="relative mt-8 aspect-[360/236] w-full max-w-[320px]" style={{ perspective: 1200 }}>
          <div className="absolute inset-0 rounded-lg bg-gradient-to-b from-[#4E1220] to-[#5E1828] shadow-[0_40px_80px_rgba(0,0,0,.55)]" />
          <div
            className="absolute inset-x-[6%] top-[6%] bottom-[8%] z-[2] flex flex-col items-center gap-1.5 rounded bg-gradient-to-br from-[#FBF7EF] to-[#ECE2CF] pt-[9%] text-[#1B231E] transition-transform duration-1000"
            style={{ transform: envState === "letter" ? "translateY(-62%)" : "translateY(0%)" }}
          >
            <span className="text-lg text-[#B8924A]">✦</span>
            <span className="font-serif text-xl font-semibold">Misión asignada</span>
            <span className="text-xs font-bold uppercase tracking-[.16em] text-vino">Identidad protegida</span>
          </div>
          <div
            className="absolute inset-0 z-[3] rounded-lg bg-gradient-to-b from-[#86283D] to-[#6A1B2D]"
            style={{ clipPath: "polygon(0 0, 50% 56%, 100% 0, 100% 100%, 0 100%)" }}
          />
          <div
            className="absolute inset-x-0 top-0 h-[60%] origin-top bg-gradient-to-b from-[#93304A] to-vino transition-transform duration-700"
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              transform: envState === "closed" ? "rotateX(0deg)" : "rotateX(180deg)",
              zIndex: envState === "closed" ? 4 : 1,
            }}
          />
          <div
            className="absolute left-1/2 top-[60%] z-[6] flex h-[66px] w-[66px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#EDD39A,#C9A45C_55%,#8C6A2E)] text-2xl text-[#4E1220] shadow-[0_6px_16px_rgba(0,0,0,.4)] transition-all duration-300"
            style={{
              transform: `translate(-50%, -50%) scale(${envState === "closed" ? 1 : 1.4})`,
              opacity: envState === "closed" ? 1 : 0,
            }}
          >
            ✦
          </div>
        </div>

        {envState === "closed" && (
          <div className="flex flex-col items-center gap-3.5">
            <Button onClick={reveal}>Descubrir mi amigo secreto</Button>
            <span className="text-sm text-[#B8B2A4]">Antes de abrir, asegúrate de que nadie esté mirando tu pantalla.</span>
            <span className="rounded-xl border border-[#9B3248]/80 bg-vino/35 px-3.5 py-2.5 text-sm font-bold text-[#F2DDE2]">
              Recuerda: no se lo cuentes a nadie.
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-7 px-5 py-10 pb-20">
      <div className="flex flex-col items-center gap-3 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Sobre abierto</span>
        <h1 className="max-w-[380px] font-serif text-4xl font-medium leading-tight">
          ¡Ya tienes a alguien a quien sorprender esta Navidad!
        </h1>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-semibold uppercase tracking-[.22em] text-dorado">Sus cinco deseos</span>
        {wishes.map((w) => (
          <div
            key={w.position}
            className="flex items-center gap-4 rounded-2xl border border-dorado/20 bg-[#0F1713] px-4.5 py-4"
          >
            <span className="w-7 shrink-0 font-serif text-2xl italic text-dorado">{ROMAN[w.position - 1]}</span>
            <span className="min-w-0 flex-1 break-words font-serif text-xl leading-tight">{w.title}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3 rounded-[22px] border border-dorado/30 bg-gradient-to-b from-esmeralda/40 to-[#102B24]/30 p-5.5 text-center">
        <span className="font-serif text-2xl font-semibold">Te dejó 3 pistas para encontrarle</span>
        <Link href="/pistas" className="w-full">
          <Button className="w-full">Ver mis pistas</Button>
        </Link>
      </div>

      <button
        onClick={replay}
        className="mx-auto text-sm font-semibold text-[#B8B2A4] underline underline-offset-2"
      >
        Ver la animación otra vez
      </button>
    </div>
  );
}
