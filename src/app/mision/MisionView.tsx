"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "@/components/CountdownTimer";
import { DrawStartOverlay } from "@/components/DrawStartOverlay";
import { ROMAN, MIN_GIFT_COP } from "@/lib/content";
import { formatCOP } from "@/lib/format";
import { isSafeHttpUrl } from "@/lib/urls";

const POLL_MS = 5000;
const ENVELOPE_KEY = "mas_envelope_opened";

type EnvState = "closed" | "opening" | "letter" | "open";
type Estado = { status: "open" | "drawn"; completedCount: number; totalCount: number };

// Las fechas ya llegan formateadas desde el servidor (lib/dates.ts es server-only);
// este componente cliente nunca formatea fechas para no desincronizar SSR/hidratación.
export type ClueView = { position: number; open: true; text: string } | { position: number; open: false; unlocksOnLabel: string };
export type MisionViewMission =
  | { ready: false }
  | { ready: true; wishes: { position: number; title: string; link: string | null }[]; clues: ClueView[] };

type Props =
  | { phase: "open"; drawAt: string; drawAtLabel: string; initialCompleted: number; initialTotal: number }
  | { phase: "drawn"; mission: MisionViewMission };

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches === true;
}

export function MisionView(props: Props) {
  const router = useRouter();
  const [celebrating, setCelebrating] = useState(false);
  const triggeredRef = useRef(false);
  const [counts, setCounts] = useState(() =>
    props.phase === "open"
      ? { completed: props.initialCompleted, total: props.initialTotal }
      : { completed: 0, total: 0 },
  );
  const [envState, setEnvState] = useState<EnvState>("closed");

  useEffect(() => {
    try {
      if (localStorage.getItem(ENVELOPE_KEY) === "1") setEnvState("open");
    } catch {
      // Si localStorage falla (modo privado, cuotas), simplemente se vuelve a mostrar el sobre cerrado.
    }
  }, []);

  useEffect(() => {
    if (props.phase !== "open" || celebrating) return;
    let cancelled = false;

    async function poll() {
      if (document.hidden || triggeredRef.current) return;
      try {
        const res = await fetch("/api/estado", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data: Estado = await res.json();
        if (cancelled || triggeredRef.current) return;
        setCounts({ completed: data.completedCount, total: data.totalCount });
        if (data.status === "drawn") {
          triggeredRef.current = true;
          setCelebrating(true);
          router.refresh();
        }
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
  }, [props.phase, celebrating, router]);

  if (celebrating) return <DrawStartOverlay onDone={() => setCelebrating(false)} />;

  if (props.phase === "open") {
    return (
      <div className="flex flex-col items-center gap-7 px-5 py-14 pb-20 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
          Mi misión navideña · secreta
        </span>
        <h1 className="font-serif text-[40px] font-medium leading-[.98] sm:text-[52px]">
          Tu misión se revela el <em className="text-[#E3C88C]">{props.drawAtLabel}</em>
        </h1>
        <CountdownTimer target={props.drawAt} size="lg" />

        <div className="grid w-full gap-3.5 text-left [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
          <div className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/20 p-5">
            <span className="text-[13px] font-semibold text-[#B8B2A4]">Inscritos</span>
            <span className="font-serif text-[44px] leading-none">{counts.total}</span>
          </div>
          <div className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/20 p-5">
            <span className="text-[13px] font-semibold text-[#B8B2A4]">Completos</span>
            <span className="font-serif text-[44px] leading-none">{counts.completed}</span>
          </div>
        </div>

        <div className="flex items-start gap-3.5 rounded-2xl border border-[#9B3248]/80 bg-vino/35 p-4 text-left">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#EDD39A,#C9A45C_55%,#8C6A2E)] text-[16px] text-[#4E1220]">
            ✦
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-[15px] font-extrabold">Pacto de silencio</span>
            <span className="text-sm leading-relaxed text-[#F2DDE2]">
              Está prohibido contarle a cualquier persona a quién te tocó. Si lo cuentas, se acaba el misterio.
            </span>
          </div>
        </div>
      </div>
    );
  }

  const { mission } = props;

  if (!mission.ready) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <h1 className="font-serif text-3xl">No alcanzaste a entrar en este sorteo</h1>
        <p className="text-[#D9D2C3]">Habla con el organizador.</p>
      </div>
    );
  }

  const { wishes, clues } = mission;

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
            <span className="text-sm text-[#B8B2A4]">Asegúrate de que nadie esté mirando tu pantalla.</span>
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
        <p className="text-[#D9D2C3]">
          Investiga. <em className="text-[#E3C88C]">Adivina quién es.</em>
        </p>
      </div>

      <div className="flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-br from-vino to-[#4E1220] px-5 py-4.5 text-center">
        <span className="text-xs font-bold uppercase tracking-[.16em] text-[#F2D9A6]">Regalo mínimo</span>
        <span className="font-serif text-[30px] leading-none">
          {formatCOP(MIN_GIFT_COP)} <span className="text-lg">COP o más</span>
        </span>
      </div>

      <div className="flex flex-col gap-2.5">
        <span className="text-xs font-semibold uppercase tracking-[.22em] text-dorado">Sus cinco deseos</span>
        {wishes.map((w) => (
          <div
            key={w.position}
            className="flex items-center gap-4 rounded-2xl border border-dorado/20 bg-[#0F1713] px-4.5 py-4"
          >
            <span className="w-7 shrink-0 font-serif text-2xl italic text-dorado">{ROMAN[w.position - 1]}</span>
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="break-words font-serif text-xl leading-tight">{w.title}</span>
              {isSafeHttpUrl(w.link) && (
                <a
                  href={w.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-words text-[13px] font-semibold"
                >
                  Ver en la tienda ↗
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3.5">
        <span className="text-xs font-semibold uppercase tracking-[.22em] text-dorado">Sus pistas</span>
        <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]">
          {clues.map((clue) => (
            <div
              key={clue.position}
              className={`flex min-h-[220px] flex-col justify-between gap-4.5 rounded-[22px] border p-5.5 ${
                clue.open
                  ? "border-dorado/35 bg-gradient-to-br from-esmeralda/60 to-[#102B24]/50"
                  : "border-marfil/10 bg-[#0D1411]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-[.2em] text-dorado">Pista {clue.position}</span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                    clue.open ? "bg-dorado/15 text-[#E3C88C]" : "bg-vino/40 text-[#F2C6CF]"
                  }`}
                >
                  {clue.open ? "Abierta" : "Sellada"}
                </span>
              </div>
              {clue.open ? (
                <span className="font-serif text-2xl leading-snug">&ldquo;{clue.text}&rdquo;</span>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-[62px] w-[62px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#9B3248,#751F32_55%,#4E1220)] text-xl text-[#E3C88C] shadow-[0_8px_18px_rgba(0,0,0,.4)]">
                    ✦
                  </div>
                  <div className="flex w-full flex-col items-center gap-1.5">
                    <span className="h-2 w-4/5 rounded bg-marfil/5" />
                    <span className="h-2 w-3/5 rounded bg-marfil/5" />
                  </div>
                </div>
              )}
              <span className="text-[13px] text-[#B8B2A4]">
                {clue.open ? "Ya está abierta" : `Se abre el ${clue.unlocksOnLabel}`}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button onClick={replay} className="mx-auto text-sm font-semibold text-[#B8B2A4] underline underline-offset-2">
        Ver la animación del sobre otra vez
      </button>
    </div>
  );
}
