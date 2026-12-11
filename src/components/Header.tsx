"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { GoldSeal } from "./Seal";
import { BottomSheet } from "./BottomSheet";

export function Header({ showMision }: { showMision: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const LINKS = [
    { href: "/", label: "Inicio" },
    { href: "/inscripcion", label: "Mi inscripción" },
    ...(showMision ? [{ href: "/mision", label: "Mi misión" }] : []),
    { href: "/reglas", label: "Reglas" },
  ];

  const current = LINKS.find((l) => l.href === pathname)?.label ?? "Menú";

  return (
    <header className="sticky top-0 z-40 border-b border-dorado/15 bg-negro/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-app items-center justify-between gap-3 px-4 py-2.5">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <GoldSeal size="sm" />
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[19px] font-semibold tracking-tight">El Misterio</span>
            <span className="mt-0.5 text-[10px] uppercase tracking-[.24em] text-dorado">Amigo Secreto</span>
          </span>
        </Link>
        <button
          onClick={() => setOpen(true)}
          aria-label="Abrir menú de navegación"
          className="flex min-h-[44px] items-center gap-2.5 rounded-full border border-dorado/35 bg-negro/60 px-4 text-sm font-semibold text-marfil focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dorado focus-visible:ring-offset-2 focus-visible:ring-offset-negro"
        >
          {current}
          <span className="flex flex-col gap-1">
            <span className="h-[1.5px] w-4 bg-dorado" />
            <span className="h-[1.5px] w-4 bg-dorado" />
            <span className="h-[1.5px] w-2.5 bg-dorado" />
          </span>
        </button>
      </div>

      <BottomSheet open={open} onClose={() => setOpen(false)} label="Menú de navegación">
        <span className="block px-1.5 pb-1.5 text-xs font-bold uppercase tracking-[.22em] text-dorado">Ir a</span>
        <nav className="flex flex-col gap-1.5">
          {LINKS.map((link) => {
            const active = link.href === pathname;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={`flex min-h-[54px] items-center justify-between rounded-2xl border px-4.5 text-base font-semibold ${
                  active ? "border-dorado bg-dorado text-negro" : "border-dorado/15 bg-transparent text-marfil"
                }`}
              >
                {link.label}
                <span className="text-sm">{active ? "●" : "→"}</span>
              </Link>
            );
          })}
        </nav>
      </BottomSheet>
    </header>
  );
}
