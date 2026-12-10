"use client";

import { RULES } from "@/lib/content";
import { Button } from "./ui/Button";

export function RulesModal({
  open,
  onClose,
  onAccept,
}: {
  open: boolean;
  onClose: () => void;
  onAccept?: () => void;
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="my-auto flex max-h-[86vh] w-full max-w-app flex-col gap-4.5 overflow-y-auto rounded-[26px] border border-dorado/30 bg-gradient-to-b from-[#14251F] to-negro p-7 animate-fadeUp"
      >
        <div className="flex items-center justify-between">
          <span className="font-serif text-3xl">Las reglas del misterio</span>
          <button
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-dorado/30 text-lg"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        {RULES.map((r, i) => (
          <div key={i} className="flex items-baseline gap-3.5">
            <span className="w-5.5 shrink-0 font-serif text-xl italic text-dorado">{r.n}</span>
            <span className="text-[15px] leading-[1.55] text-[#E3DDCF]">{r.t}</span>
          </div>
        ))}
        {onAccept && (
          <Button className="w-full" onClick={onAccept}>
            Entendido, quiero participar
          </Button>
        )}
      </div>
    </div>
  );
}
