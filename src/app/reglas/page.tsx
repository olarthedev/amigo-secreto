import { Shell } from "@/components/Shell";
import { RULES } from "@/lib/content";

// Shell lee el estado del evento para el menú (Header); sin esto, Next la
// congelaría como página estática y el menú no reflejaría un sorteo ya hecho.
export const dynamic = "force-dynamic";

export default function ReglasPage() {
  return (
    <Shell>
      <div className="flex flex-col gap-5 px-5 py-10 pb-20">
        <h1 className="font-serif text-4xl">Las reglas del misterio</h1>
        <div className="flex flex-col gap-4.5 rounded-3xl border border-dorado/20 bg-esmeralda/15 p-7">
          {RULES.map((r, i) => (
            <div key={i} className="flex items-baseline gap-3.5">
              <span className="w-5.5 shrink-0 font-serif text-xl italic text-dorado">{r.n}</span>
              <span className="text-[15px] leading-[1.55] text-[#E3DDCF]">{r.t}</span>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}
