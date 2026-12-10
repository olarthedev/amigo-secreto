import { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-3xl border border-dorado/20 bg-gradient-to-b from-esmeralda/30 to-[#102B24]/30 p-6 ${className}`}
      {...props}
    />
  );
}

/** Tarjeta clara tipo "papel", usada para contenido secreto (deseos, misión). */
export function PaperCard({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-3xl bg-gradient-to-br from-[#F7F2E8] to-[#EDE4D2] text-[#1B231E] shadow-[0_30px_60px_rgba(0,0,0,.35)] p-6 ${className}`}
      {...props}
    />
  );
}
