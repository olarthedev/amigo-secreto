"use server";

import { getCurrentParticipant } from "@/lib/auth";
import { getEvent, saveWishes, saveClues, markParticipantCompleted } from "@/lib/db";

const SESSION_ERROR = "Tu sesión expiró. Vuelve a entrar con tu enlace personal.";
const CLOSED_ERROR = "El sorteo ya se realizó, tu inscripción quedó cerrada.";

type WishInput = { name: string; link: string };

export async function saveWishesStep(wishes: WishInput[]) {
  const participant = await getCurrentParticipant();
  if (!participant) return { ok: false as const, error: SESSION_ERROR };

  const event = await getEvent();
  if (event?.status === "drawn") return { ok: false as const, error: CLOSED_ERROR };

  const cleaned = wishes.map((w) => ({ name: w.name.trim(), link: w.link.trim() }));
  if (cleaned.length !== 5 || cleaned.some((w) => !w.name)) {
    return { ok: false as const, error: "Escribe tus 5 deseos." };
  }

  const ok = await saveWishes(
    participant.id,
    cleaned.map((w, i) => ({ position: i + 1, title: w.name, link: w.link || null })),
  );
  if (!ok) return { ok: false as const, error: "No pudimos guardar tu lista de deseos. Intenta de nuevo." };
  return { ok: true as const };
}

export async function saveCluesStep(clues: string[]) {
  const participant = await getCurrentParticipant();
  if (!participant) return { ok: false as const, error: SESSION_ERROR };

  const event = await getEvent();
  if (event?.status === "drawn") return { ok: false as const, error: CLOSED_ERROR };

  const cleaned = clues.map((c) => c.trim());
  if (cleaned.length !== 3 || cleaned.some((c) => !c)) {
    return { ok: false as const, error: "Escribe tus 3 pistas." };
  }

  const ok = await saveClues(
    participant.id,
    cleaned.map((text, i) => ({ position: i + 1, text })),
  );
  if (!ok) return { ok: false as const, error: "No pudimos guardar tus pistas. Intenta de nuevo." };
  return { ok: true as const };
}

export async function finishRegistration() {
  const participant = await getCurrentParticipant();
  if (!participant) return { ok: false as const, error: SESSION_ERROR };

  const event = await getEvent();
  if (event?.status === "drawn") return { ok: false as const, error: CLOSED_ERROR };

  const ok = await markParticipantCompleted(participant.id);
  if (!ok) return { ok: false as const, error: "No pudimos confirmar tu inscripción. Intenta de nuevo." };
  return { ok: true as const };
}
