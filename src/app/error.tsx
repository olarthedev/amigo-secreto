"use client";

import { SnowLayer } from "@/components/SnowLayer";
import { Button } from "@/components/ui/Button";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <>
      <SnowLayer />
      <main className="relative z-[1] mx-auto flex min-h-screen max-w-app flex-col items-center justify-center gap-5 border-x border-dorado/10 bg-negro/40 px-6 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Ups</span>
        <h1 className="font-serif text-3xl font-medium">Algo salió mal. Intenta de nuevo.</h1>
        <Button onClick={reset}>Reintentar</Button>
      </main>
    </>
  );
}
