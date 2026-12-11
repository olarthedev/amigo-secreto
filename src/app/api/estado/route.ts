import { NextResponse } from "next/server";
import { countParticipants, getEvent } from "@/lib/db";

export const dynamic = "force-dynamic";
export const revalidate = 0;

/** Estado público del evento para el polling de /mision: nunca nombres, ids ni tokens. */
export async function GET() {
  const [event, counts] = await Promise.all([getEvent(), countParticipants()]);

  return NextResponse.json(
    {
      status: event?.status ?? "open",
      completedCount: counts.completed,
      totalCount: counts.total,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
