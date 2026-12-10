import "server-only";
import { supabaseAdmin } from "./supabaseAdmin";
import type { AdminAuditRow, ClueRow, EventRow, MissionResult, ParticipantRow, WishRow } from "./types";

export async function getEvent(): Promise<EventRow | null> {
  const { data } = await supabaseAdmin().from("event").select("*").eq("id", 1).maybeSingle();
  return data ?? null;
}

export async function getParticipantByToken(token: string): Promise<ParticipantRow | null> {
  const { data } = await supabaseAdmin()
    .from("participants")
    .select("*")
    .eq("access_token", token)
    .maybeSingle();
  return data ?? null;
}

export async function getParticipantById(id: string): Promise<ParticipantRow | null> {
  const { data } = await supabaseAdmin().from("participants").select("*").eq("id", id).maybeSingle();
  return data ?? null;
}

export async function deleteParticipant(id: string): Promise<boolean> {
  const { error } = await supabaseAdmin().from("participants").delete().eq("id", id);
  return !error;
}

export type ParticipantOverview = ParticipantRow & { wishCount: number; clueCount: number };

/** Lista de participantes para el panel de admin, con cuántos deseos/pistas llenó cada uno. */
export async function getParticipantsOverview(): Promise<ParticipantOverview[]> {
  const db = supabaseAdmin();
  const [{ data: participants }, { data: wishes }, { data: clues }] = await Promise.all([
    db.from("participants").select("*").order("created_at", { ascending: true }),
    db.from("wishes").select("participant_id"),
    db.from("clues").select("participant_id"),
  ]);

  const wishCounts = countBy(wishes ?? [], (w) => w.participant_id);
  const clueCounts = countBy(clues ?? [], (c) => c.participant_id);

  return (participants ?? []).map((p) => ({
    ...p,
    wishCount: wishCounts.get(p.id) ?? 0,
    clueCount: clueCounts.get(p.id) ?? 0,
  }));
}

function countBy<T>(rows: T[], key: (row: T) => string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const k = key(row);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
}

export async function countParticipants(): Promise<{ total: number; completed: number }> {
  const db = supabaseAdmin();
  const [{ count: total }, { count: completed }] = await Promise.all([
    db.from("participants").select("id", { count: "exact", head: true }),
    db.from("participants").select("id", { count: "exact", head: true }).eq("completed", true),
  ]);
  return { total: total ?? 0, completed: completed ?? 0 };
}

export async function createParticipant(fullName: string, accessToken: string): Promise<ParticipantRow | null> {
  const { data, error } = await supabaseAdmin()
    .from("participants")
    .insert({ full_name: fullName, access_token: accessToken })
    .select("*")
    .single();
  if (error) return null;
  return data;
}

export async function getWishesByParticipant(participantId: string): Promise<WishRow[]> {
  const { data } = await supabaseAdmin()
    .from("wishes")
    .select("*")
    .eq("participant_id", participantId)
    .order("position", { ascending: true });
  return data ?? [];
}

export async function getCluesByParticipant(participantId: string): Promise<ClueRow[]> {
  const { data } = await supabaseAdmin()
    .from("clues")
    .select("*")
    .eq("participant_id", participantId)
    .order("position", { ascending: true });
  return data ?? [];
}

export async function saveWishes(participantId: string, wishes: Omit<WishRow, "participant_id">[]) {
  const rows: WishRow[] = wishes.map((w) => ({ ...w, participant_id: participantId }));
  const { error } = await supabaseAdmin().from("wishes").upsert(rows, { onConflict: "participant_id,position" });
  return !error;
}

export async function saveClues(participantId: string, clues: Omit<ClueRow, "participant_id">[]) {
  const rows: ClueRow[] = clues.map((c) => ({ ...c, participant_id: participantId }));
  const { error } = await supabaseAdmin().from("clues").upsert(rows, { onConflict: "participant_id,position" });
  return !error;
}

export async function markParticipantCompleted(participantId: string) {
  const { error } = await supabaseAdmin()
    .from("participants")
    .update({ completed: true })
    .eq("id", participantId);
  return !error;
}

/** Ejecuta el sorteo (función run_draw en la base de datos). */
export async function runDraw(): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabaseAdmin().rpc("run_draw");
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

/** Misión de quien tiene ese token: deseos y pistas de su destinatario, nunca su identidad. */
export async function getMyMission(token: string): Promise<MissionResult> {
  const { data, error } = await supabaseAdmin().rpc("my_mission", { p_token: token });
  if (error) return { ready: false };
  return data as MissionResult;
}

/** Borra las asignaciones y vuelve el evento a 'open'. Solo para pruebas. */
export async function resetEvent(): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabaseAdmin().rpc("reset_event");
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function updateEventSchedule(drawAtIso: string, clueStartDate: string): Promise<boolean> {
  const { error } = await supabaseAdmin()
    .from("event")
    .update({ draw_at: drawAtIso, clue_start_date: clueStartDate })
    .eq("id", 1);
  return !error;
}

export async function getAssignmentCount(): Promise<number> {
  const { count } = await supabaseAdmin()
    .from("assignments")
    .select("giver_id", { count: "exact", head: true });
  return count ?? 0;
}

export async function logAdminAudit(action: string) {
  await supabaseAdmin().from("admin_audit").insert({ action });
}

export async function listAdminAudit(limit = 8): Promise<AdminAuditRow[]> {
  const { data } = await supabaseAdmin()
    .from("admin_audit")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  return data ?? [];
}
