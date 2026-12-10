import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { PaperCard } from "@/components/ui/Card";
import { ROMAN, MIN_GIFT_COP } from "@/lib/content";
import { formatCOP } from "@/lib/format";
import { formatCalendarDate } from "@/lib/dates";
import { isSafeHttpUrl } from "@/lib/urls";
import type { MissionResult } from "@/lib/types";

type ReadyMission = Extract<MissionResult, { ready: true }>;

export function MisionView({ mission }: { mission: ReadyMission }) {
  const { wishes, clues } = mission;
  const unlocked = clues.filter((c) => c.open).length;
  const nextClue = clues.find((c) => !c.open);

  return (
    <div className="flex flex-col gap-7 px-5 py-10 pb-20">
      <div className="flex flex-col gap-2">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
          Mi misión navideña · secreta
        </span>
        <h1 className="font-serif text-4xl font-medium">
          Investiga. <em className="text-[#E3C88C]">Adivina quién es.</em>
        </h1>
      </div>

      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr))]">
        <div className="flex flex-col gap-1.5 rounded-2xl bg-gradient-to-br from-vino to-[#4E1220] px-5 py-4.5">
          <span className="text-xs font-bold uppercase tracking-[.16em] text-[#F2D9A6]">Regalo mínimo</span>
          <span className="font-serif text-[30px] leading-none">
            {formatCOP(MIN_GIFT_COP)} <span className="text-lg">COP o más</span>
          </span>
        </div>
        <div className="flex flex-col gap-1.5 rounded-2xl border border-dorado/20 bg-esmeralda/25 px-5 py-4.5">
          <span className="text-xs font-bold uppercase tracking-[.16em] text-dorado">Entrega del regalo</span>
          <span className="font-serif text-[30px] leading-none">24 dic</span>
        </div>
        <Link
          href="/pistas"
          className="flex flex-col gap-1.5 rounded-2xl border border-dorado/20 bg-esmeralda/25 px-5 py-4.5"
        >
          <span className="text-xs font-bold uppercase tracking-[.16em] text-dorado">Pistas reveladas</span>
          <span className="font-serif text-[30px] leading-none">
            {unlocked} <span className="text-lg text-[#B8B2A4]">de 3 →</span>
          </span>
        </Link>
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

      <PaperCard className="flex flex-col gap-3.5">
        <span className="font-serif text-2xl font-semibold">Sus pistas</span>
        {clues.map((clue) => (
          <div
            key={clue.position}
            className="flex items-start gap-3 border-t border-[#D8CBB0] py-3 first:border-t-0 first:pt-0"
          >
            <span
              className={`flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${
                clue.open ? "bg-esmeralda text-[#E3C88C]" : "bg-vino/20 text-vino"
              }`}
            >
              {clue.position}
            </span>
            <div className="flex flex-col gap-0.5">
              <span className="text-base font-semibold leading-snug">
                {clue.open ? `"${clue.text}"` : "Pista sellada"}
              </span>
              {!clue.open && clue.position === nextClue?.position && (
                <span className="text-[13px] text-[#4C544E]">Se abre el {formatCalendarDate(clue.unlocksOn)}</span>
              )}
            </div>
          </div>
        ))}
        <Link href="/pistas">
          <Button variant="secondary" className="w-full !border-vino !bg-vino !text-marfil">
            Ver todas las pistas
          </Button>
        </Link>
      </PaperCard>
    </div>
  );
}
