import { redirect } from "next/navigation";
import { getCurrentParticipant } from "@/lib/auth";
import { getEvent, getMyMission } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { formatCalendarDate } from "@/lib/dates";

export default async function PistasPage() {
  const participant = await getCurrentParticipant();
  if (!participant) redirect("/");

  const event = await getEvent();
  if (!event) redirect("/");
  if (event.status === "open") redirect("/sala");

  const mission = await getMyMission(participant.access_token);
  if (!mission.ready) redirect("/sala");

  const { clues } = mission;
  const nextClue = clues.find((c) => !c.open);

  return (
    <Shell>
      <div className="flex flex-col gap-7 px-5 py-10 pb-20">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex max-w-[400px] flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Pistas navideñas</span>
            <h1 className="font-serif text-4xl font-medium leading-tight">Tres pistas, una por día</h1>
            <span className="text-[15px] leading-relaxed text-[#B8B2A4]">
              Las escribió tu persona misteriosa. Cada día se abre una nueva: júntalas y descubre quién es.
            </span>
          </div>
          {nextClue && (
            <div className="flex flex-col gap-1 rounded-2xl border border-dorado/30 bg-esmeralda/25 px-5 py-4">
              <span className="text-xs font-bold uppercase tracking-[.14em] text-dorado">Próxima pista</span>
              <span className="font-serif text-2xl">{formatCalendarDate(nextClue.unlocksOn)}</span>
            </div>
          )}
        </div>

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
                {clue.open ? "Ya está abierta" : `Se abre el ${formatCalendarDate(clue.unlocksOn)}`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
