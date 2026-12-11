import { ReactNode } from "react";
import { getEvent } from "@/lib/db";
import { getCurrentParticipant } from "@/lib/auth";
import { Header } from "./Header";
import { SnowLayer } from "./SnowLayer";
import { DrawWatcher } from "./DrawWatcher";

export async function Shell({
  children,
  watchDraw = true,
}: {
  children: ReactNode;
  /** false en /mision: ya maneja el sorteo ella misma. */
  watchDraw?: boolean;
}) {
  const [event, participant] = await Promise.all([getEvent(), getCurrentParticipant()]);

  return (
    <>
      <SnowLayer />
      <Header showMision={participant?.completed === true} />
      {watchDraw && participant?.completed && event?.status === "open" && <DrawWatcher />}
      <main className="relative z-[1] mx-auto min-h-[calc(100vh-65px)] max-w-app border-x border-dorado/10 bg-negro/40">
        {children}
      </main>
    </>
  );
}
