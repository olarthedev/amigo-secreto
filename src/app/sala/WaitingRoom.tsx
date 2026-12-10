"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CountdownTimer } from "@/components/CountdownTimer";
import type { EventRow } from "@/lib/types";

const POLL_MS = 5000;

type Estado = { status: "open" | "drawn"; completedCount: number; totalCount: number };

export function WaitingRoom({
  event,
  drawAtLabel,
  initialCompleted,
  initialTotal,
}: {
  event: EventRow;
  drawAtLabel: string;
  initialCompleted: number;
  initialTotal: number;
}) {
  const router = useRouter();
  const targetMs = new Date(event.draw_at).getTime();

  // Arranca en null (igual en SSR e hidratación) y recién calcula la hora real tras montar,
  // para no comparar con Date.now() durante el primer render (mismatch servidor/cliente).
  const [now, setNow] = useState<number | null>(null);
  const [counts, setCounts] = useState({ completed: initialCompleted, total: initialTotal });
  const [drawn, setDrawn] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/estado", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data: Estado = await res.json();
        if (cancelled) return;
        setCounts({ completed: data.completedCount, total: data.totalCount });
        if (data.status === "drawn") setDrawn(true);
      } catch {
        // Un fallo puntual de red no es grave: el siguiente intento lo resuelve.
      }
    }

    poll();
    const id = setInterval(poll, POLL_MS);
    function onVisibilityChange() {
      if (!document.hidden) poll();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!drawn) return;

    const reduceMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;

    if (reduceMotion) {
      router.push("/revelacion");
      return;
    }

    setCelebrating(true);
    const id = setTimeout(() => router.push("/revelacion"), 3000);
    return () => clearTimeout(id);
  }, [drawn, router]);

  if (celebrating) return <CelebrationScreen />;

  const phase = drawn ? "finalizado" : now !== null && now >= targetMs ? "en_curso" : "proximo";
  const phaseLabel = phase === "en_curso" ? "En curso" : phase === "finalizado" ? "Finalizado" : "Próximo";

  return (
    <div className="relative flex flex-col items-center gap-7 px-5 py-14 pb-20 text-center">
      <span className="flex items-center gap-1.5 rounded-full border border-dorado/20 bg-dorado/15 px-3.5 py-2 text-[13px] font-semibold text-[#E3C88C]">
        <span className="h-1.5 w-1.5 rounded-full bg-dorado" />
        {phaseLabel}
      </span>
      <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
        Sala del sorteo · {drawAtLabel}
      </span>
      <h1 className="font-serif text-[40px] font-medium leading-[.98] sm:text-[52px]">
        La Navidad está llena de sorpresas. <em className="text-[#E3C88C]">¿Estás preparado?</em>
      </h1>
      <CountdownTimer target={event.draw_at} size="lg" />

      {phase === "en_curso" && (
        <span className="text-[15px] text-[#D9D2C3]">Esperando a que el organizador inicie el sorteo…</span>
      )}

      <div className="grid w-full gap-3.5 text-left [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
        <div className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/20 p-5">
          <span className="text-[13px] font-semibold text-[#B8B2A4]">Inscritos</span>
          <span className="font-serif text-[44px] leading-none">{counts.total}</span>
          <span className="text-sm leading-relaxed text-[#D9D2C3]">
            El sorteo empieza solo cuando quien organiza lo active, a la hora anunciada.
          </span>
        </div>
        <div className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/20 p-5">
          <span className="text-[13px] font-semibold text-[#B8B2A4]">Completos</span>
          <span className="font-serif text-[44px] leading-none">{counts.completed}</span>
          <span className="text-sm leading-relaxed text-[#D9D2C3]">
            Deseos y pistas listos. Solo ellos entran en el sorteo.
          </span>
        </div>
      </div>
    </div>
  );
}

function CelebrationScreen() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-7 px-5 text-center">
      <div
        className="flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#EDD39A,#C9A45C_55%,#8C6A2E)] text-4xl text-[#4E1220] shadow-[0_10px_30px_rgba(201,164,92,.5)]"
        style={{ animation: "starPulse 1.4s ease-in-out infinite" }}
      >
        ✦
      </div>
      <h1 className="font-serif text-3xl font-medium">¡El sorteo ha comenzado!</h1>
      <div className="h-1.5 w-full max-w-[280px] overflow-hidden rounded-full bg-marfil/10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#B8924A] to-[#E7CB8C]"
          style={{ animation: "bar 3s linear forwards" }}
        />
      </div>
    </div>
  );
}
