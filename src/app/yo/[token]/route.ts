import { NextRequest, NextResponse } from "next/server";
import { getParticipantByToken } from "@/lib/db";
import { setParticipantCookie } from "@/lib/auth";

export async function GET(request: NextRequest, { params }: { params: { token: string } }) {
  const participant = await getParticipantByToken(params.token);

  if (!participant) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const destination = participant.completed ? "/mision" : "/inscripcion";

  setParticipantCookie(params.token);
  return NextResponse.redirect(new URL(destination, request.url));
}
