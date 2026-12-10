"use server";

import { timingSafeEqual } from "crypto";
import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isAdminAuthed, setAdminCookie, clearAdminCookie } from "@/lib/auth";
import { runDraw, resetEvent, logAdminAudit, getParticipantsOverview } from "@/lib/db";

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

export async function resetEventAction() {
  if (!isAdminAuthed()) return { ok: false as const, error: "Sesión de administrador expirada." };

  const res = await resetEvent();
  if (!res.ok) return res;

  revalidatePath("/admin");
  return { ok: true as const };
}
