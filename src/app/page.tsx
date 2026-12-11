import Link from "next/link";
import { getCurrentParticipant } from "@/lib/auth";
import { getEvent } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { Button } from "@/components/ui/Button";
import { CountdownTimer } from "@/components/CountdownTimer";
import { RulesButton } from "@/components/RulesButton";
import { EnvelopeSeal } from "@/components/EnvelopeSeal";
import { HOW_STEPS, MIN_GIFT_COP } from "@/lib/content";
import { formatCOP } from "@/lib/format";
import { formatEventDateTime, formatEventWeekday } from "@/lib/dates";

export default async function HomePage() {
  const participant = await getCurrentParticipant();
  const event = await getEvent();
  const inviteCode = process.env.INVITE_CODE;

  if (!event) {
    return (
      <Shell>
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
            Aún no hay un misterio activo
          </span>
          <h1 className="font-serif text-4xl">El Misterio del Amigo Secreto</h1>
          <p className="text-[#D9D2C3]">Quien organiza todavía no ha configurado el evento.</p>
        </div>
      </Shell>
    );
  }

  const continueHref = !participant
    ? null
    : !participant.completed
      ? "/inscripcion"
      : event.status === "open"
        ? "/sala"
        : "/revelacion";

  return (
    <Shell>
      <div className="mx-auto max-w-[1200px] px-5 py-10 pb-20">
        <div className="grid items-center gap-10 [grid-template-columns:repeat(auto-fit,minmax(min(100%,440px),1fr))]">
          <div className="flex flex-col gap-6 animate-fadeUp">
            <EnvelopeSeal />
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-dorado" />
              <span className="text-xs font-semibold uppercase tracking-[.26em] text-dorado">
                Navidad 2026 · Edición familiar
              </span>
            </div>
            <h1 className="font-serif text-[48px] font-medium leading-[.92] tracking-tight sm:text-[64px]">
              El Misterio del <em className="italic text-[#E3C88C]">Amigo Secreto</em>
            </h1>
            <p className="max-w-[520px] text-lg leading-relaxed text-[#D9D2C3]">
              Esta Navidad, el mejor regalo será descubrir quién está detrás del misterio.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {participant ? (
                <div className="flex flex-col gap-1.5">
                  <Link href={continueHref!}>
                    <Button>Continuar</Button>
                  </Link>
                  <span className="text-[13px] text-[#B8B2A4]">Entraste como {participant.full_name}</span>
                </div>
              ) : inviteCode ? (
                <div className="flex flex-col gap-1.5">
                  <Link href={`/unirse/${inviteCode}`}>
                    <Button>Quiero participar</Button>
                  </Link>
                  <span className="text-[13px] text-[#B8B2A4]">
                    ¿Ya te inscribiste en otro celular? Abre el link personal que guardaste en tu WhatsApp.
                  </span>
                </div>
              ) : (
                <span className="text-[15px] text-[#D9D2C3]">Pídele el link de invitación al organizador.</span>
              )}
              <RulesButton />
            </div>
            <div className="mt-1.5 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-dorado/20 bg-dorado/20">
              <div className="flex flex-col gap-1.5 bg-[#121D18] p-4">
                <span className="text-[11px] uppercase tracking-[.16em] text-dorado">Sorteo virtual</span>
                <span className="font-serif text-xl capitalize leading-tight">{formatEventWeekday(event.draw_at)}</span>
                <span className="text-[13px] text-[#B8B2A4]">en vivo</span>
              </div>
              <div className="flex flex-col gap-1.5 bg-[#121D18] p-4">
                <span className="text-[11px] uppercase tracking-[.16em] text-dorado">Regalo mínimo</span>
                <span className="font-serif text-xl leading-tight">{formatCOP(MIN_GIFT_COP)}</span>
                <span className="text-[13px] text-[#B8B2A4]">COP o más</span>
              </div>
              <div className="flex flex-col gap-1.5 bg-[#121D18] p-4">
                <span className="text-[11px] uppercase tracking-[.16em] text-dorado">Entrega</span>
                <span className="font-serif text-xl leading-tight">24 dic</span>
                <span className="text-[13px] text-[#B8B2A4]">Se descubre todo</span>
              </div>
            </div>
            <div className="flex items-start gap-3.5 rounded-2xl border border-[#9B3248]/80 bg-vino/35 p-4">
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
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-dorado/20 bg-gradient-to-b from-esmeralda/35 to-[#102B24]/25 p-7">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
              El sorteo comienza en
            </span>
            <span className="font-serif text-2xl">{formatEventDateTime(event.draw_at)}</span>
            <span className="text-sm text-[#B8B2A4]">Encuentro virtual · todos conectados al mismo tiempo</span>
          </div>
          <CountdownTimer target={event.draw_at} />
        </div>

        <div className="mt-20 flex flex-col gap-8">
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Cómo funciona</span>
            <h2 className="font-serif text-4xl font-medium">Cuatro momentos, un solo secreto.</h2>
          </div>
          <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))]">
            {HOW_STEPS.map((h) => (
              <div
                key={h.n}
                className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/15 p-6 transition hover:-translate-y-1 hover:border-dorado/50"
              >
                <span className="font-serif text-4xl italic leading-none text-dorado">{h.n}</span>
                <span className="font-serif text-2xl leading-tight">{h.t}</span>
                <span className="text-sm leading-relaxed text-[#B8B2A4]">{h.d}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Shell>
  );
}
