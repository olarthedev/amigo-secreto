"use server";

import { createParticipant } from "@/lib/db";
import { generateAccessToken } from "@/lib/tokens";
import { setParticipantCookie } from "@/lib/auth";

export async function registerName(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false as const, error: "Escribe tu nombre." };

  const accessToken = generateAccessToken();
  const participant = await createParticipant(trimmed, accessToken);
  if (!participant) {
    return { ok: false as const, error: "No pudimos guardar tu inscripción. Intenta de nuevo." };
  }

  setParticipantCookie(accessToken);
  return { ok: true as const };
}
