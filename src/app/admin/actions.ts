"use server";

import { timingSafeEqual } from "crypto";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed, setAdminCookie, clearAdminCookie } from "@/lib/auth";
import {
  runDraw,
  resetEvent,
  logAdminAudit,
  getParticipantsOverview,
  getEvent,
  getParticipantById,
  deleteParticipant,
  updateEventSchedule,
} from "@/lib/db";
import { fromBogotaDatetimeLocal } from "@/lib/bogotaTime";

function passwordMatches(input: string) {
  const expected = process.env.ADMIN_PASSWORD ?? "";
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function loginAdmin(password: string) {
  if (!passwordMatches(password)) {
    return { ok: false as const, error: "Contraseña incorrecta." };
  }
  setAdminCookie();
  revalidatePath("/admin");
  return { ok: true as const };
}

export async function logoutAdmin() {
  clearAdminCookie();
  revalidatePath("/admin");
}

export async function startDraw() {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };

  const res = await runDraw();
  if (!res.ok) return res;

  revalidatePath("/admin");
  return { ok: true as const };
}

export async function emergencyReveal(password: string, reason: string) {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };
  if (!passwordMatches(password)) return { ok: false as const, error: "Contraseña incorrecta." };
  if (!reason.trim()) return { ok: false as const, error: "Escribe el motivo de la emergencia." };

  const { data: assignments } = await supabaseAdmin().from("assignments").select("giver_id, receiver_id");
  const participants = await getParticipantsOverview();
  const nameById = new Map(participants.map((p) => [p.id, p.full_name]));

  const pairs = (assignments ?? []).map((a) => ({
    giver: nameById.get(a.giver_id) ?? "—",
    receiver: nameById.get(a.receiver_id) ?? "—",
  }));

  await logAdminAudit(`revelacion_emergencia: ${reason.trim()}`);

  revalidatePath("/admin");
  return { ok: true as const, pairs };
}

export async function resetEventAction(confirmation: string) {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };
  if (confirmation.trim().toUpperCase() !== "REINICIAR") {
    return { ok: false as const, error: 'Escribe la palabra "REINICIAR" para confirmar.' };
  }

  const res = await resetEvent();
  if (!res.ok) return res;

  revalidatePath("/admin");
  return { ok: true as const };
}

export async function deleteParticipantAction(participantId: string) {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };

  const event = await getEvent();
  if (event?.status !== "open") {
    return { ok: false as const, error: "Ya no se pueden eliminar inscritos: el sorteo ya se realizó." };
  }

  const ok = await deleteParticipant(participantId);
  if (!ok) return { ok: false as const, error: "No pudimos eliminar a este participante. Intenta de nuevo." };

  revalidatePath("/admin");
  return { ok: true as const };
}

export async function recoverLink(participantId: string) {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };

  const participant = await getParticipantById(participantId);
  if (!participant) return { ok: false as const, error: "No encontramos a ese participante." };

  await logAdminAudit(`recover_link: ${participant.full_name}`);
  revalidatePath("/admin");
  return { ok: true as const, token: participant.access_token, name: participant.full_name };
}

const DATETIME_LOCAL_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export async function updateEventScheduleAction(drawAtLocal: string, clueStartDate: string) {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };
  if (!DATETIME_LOCAL_RE.test(drawAtLocal)) {
    return { ok: false as const, error: "Fecha y hora del sorteo inválidas." };
  }
  if (!DATE_RE.test(clueStartDate)) {
    return { ok: false as const, error: "Fecha de inicio de pistas inválida." };
  }

  const drawAtIso = fromBogotaDatetimeLocal(drawAtLocal);
  const ok = await updateEventSchedule(drawAtIso, clueStartDate);
  if (!ok) return { ok: false as const, error: "No pudimos guardar los cambios. Intenta de nuevo." };

  revalidatePath("/admin");
  revalidatePath("/");
  return { ok: true as const };
}
