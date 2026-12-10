"use client";

import { useEffect, useState } from "react";

function pad(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

function unitsFor(target: number, now: number) {
  const diff = Math.max(0, target - now);
  return [
    { v: pad(Math.floor(diff / 86_400_000)), l: "Días" },
    { v: pad(Math.floor(diff / 3_600_000) % 24), l: "Horas" },
    { v: pad(Math.floor(diff / 60_000) % 60), l: "Min" },
    { v: pad(Math.floor(diff / 1000) % 60), l: "Seg" },
  ];
}

const PLACEHOLDER_UNITS = [
  { v: "--", l: "Días" },
  { v: "--", l: "Horas" },
  { v: "--", l: "Min" },
  { v: "--", l: "Seg" },
];

export function CountdownTimer({ target, size = "md" }: { target: string; size?: "md" | "lg" }) {
  const targetMs = new Date(target).getTime();
  // Arranca en un placeholder fijo: calcular con Date.now() ya en el primer render
  // produciría un valor distinto en el servidor (SSR) y en el navegador (hidratación),
  // lo que React reporta como mismatch de contenido.
  const [units, setUnits] = useState(PLACEHOLDER_UNITS);

  useEffect(() => {
    setUnits(unitsFor(targetMs, Date.now()));
    const id = setInterval(() => setUnits(unitsFor(targetMs, Date.now())), 1000);
    return () => clearInterval(id);
  }, [targetMs]);

  const numberSize = size === "lg" ? "text-[clamp(28px,9vw,64px)]" : "text-[clamp(18px,6vw,36px)]";

  return (
    <div className="grid w-full grid-cols-4 gap-2 sm:gap-3">
      {units.map((u) => (
        <div
          key={u.l}
          className="flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl border border-dorado/30 bg-negro py-3.5 text-center"
        >
          <span className={`font-serif leading-none tabular-nums text-marfil ${numberSize}`}>{u.v}</span>
          <span className="text-[11px] uppercase tracking-[.16em] text-dorado">{u.l}</span>
        </div>
      ))}
    </div>
  );
}
