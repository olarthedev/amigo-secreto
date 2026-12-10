import { ReactNode } from "react";
import { getEvent } from "@/lib/db";
import { Header } from "./Header";
import { SnowLayer } from "./SnowLayer";

export async function Shell({ children }: { children: ReactNode }) {
  const event = await getEvent();

  return (
    <>
      <SnowLayer />
      <Header drawn={event?.status === "drawn"} />
      <main className="relative z-[1] mx-auto min-h-[calc(100vh-65px)] max-w-app border-x border-dorado/10 bg-negro/40">
        {children}
      </main>
    </>
  );
}
