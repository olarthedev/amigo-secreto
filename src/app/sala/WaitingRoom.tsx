import { CountdownTimer } from "@/components/CountdownTimer";
import { formatLongDate } from "@/lib/format";
import type { EventRow } from "@/lib/types";

export function WaitingRoom({ event, totalRegistered }: { event: EventRow; totalRegistered: number }) {
  return (
    <div className="relative flex flex-col items-center gap-7 px-5 py-14 pb-20 text-center">
      <span className="flex items-center gap-1.5 rounded-full border border-dorado/20 bg-dorado/15 px-3.5 py-2 text-[13px] font-semibold text-[#E3C88C]">
        <span className="h-1.5 w-1.5 rounded-full bg-dorado" />
        Próximo
      </span>
      <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
        Sala del sorteo · {formatLongDate(event.draw_at)}
      </span>
      <h1 className="font-serif text-[40px] font-medium leading-[.98] sm:text-[52px]">
        La Navidad está llena de sorpresas. <em className="text-[#E3C88C]">¿Estás preparado?</em>
      </h1>
      <CountdownTimer target={event.draw_at} size="lg" />

      <div className="grid w-full gap-3.5 text-left [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
        <div className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/20 p-5">
          <span className="text-[13px] font-semibold text-[#B8B2A4]">Participantes inscritos</span>
          <span className="font-serif text-[44px] leading-none">{totalRegistered}</span>
          <span className="text-sm leading-relaxed text-[#D9D2C3]">
            El sorteo empieza solo cuando quien organiza lo active, a la hora anunciada.
          </span>
        </div>
        <div className="flex flex-col gap-3.5 rounded-[20px] border border-dorado/20 bg-esmeralda/20 p-5">
          <span className="text-[13px] font-semibold text-[#B8B2A4]">Tu conexión</span>
          <span className="font-serif text-[30px] leading-tight">Lista para el sorteo</span>
          <span className="text-sm leading-relaxed text-[#D9D2C3]">
            Busca un lugar tranquilo: tu resultado aparecerá solo en tu pantalla.
          </span>
        </div>
      </div>
    </div>
  );
}
