import Link from "next/link";
import { SnowLayer } from "@/components/SnowLayer";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <SnowLayer />
      <main className="relative z-[1] mx-auto flex min-h-screen max-w-app flex-col items-center justify-center gap-5 border-x border-dorado/10 bg-negro/40 px-6 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">404</span>
        <h1 className="font-serif text-3xl font-medium">Este camino no lleva al misterio</h1>
        <Link href="/">
          <Button>Volver al inicio</Button>
        </Link>
      </main>
    </>
  );
}
