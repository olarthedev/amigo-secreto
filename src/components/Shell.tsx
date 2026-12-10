import { ReactNode } from "react";
import { Header } from "./Header";
import { SnowLayer } from "./SnowLayer";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <>
      <SnowLayer />
      <Header />
      <main className="relative z-[1] mx-auto min-h-[calc(100vh-65px)] max-w-app border-x border-dorado/10 bg-negro/40">
        {children}
      </main>
    </>
  );
}
