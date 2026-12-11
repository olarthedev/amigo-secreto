"use client";

import { ReactNode, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { toBogotaDatetimeLocal } from "@/lib/bogotaTime";
import type { AdminAuditRow, EventRow } from "@/lib/types";
import type { ParticipantOverview } from "@/lib/db";
import {
  deleteParticipantAction,
  emergencyReveal,
  logoutAdmin,
  recoverLink,
  resetEventAction,
  startDraw,
  updateEventScheduleAction,
} from "./actions";

type ParticipantRowData = ParticipantOverview & { createdAtLabel: string };
type AuditRowData = AdminAuditRow & { dateLabel: string };

function actionLabel(action: string) {
  if (action === "run_draw") return "Sorteo iniciado";
  if (action === "reset_event") return "Sorteo reiniciado (pruebas)";
  if (action.startsWith("revelacion_emergencia")) return "Revelación de emergencia";
  if (action.startsWith("recover_link")) return "Enlace recuperado";
  return action;
}

type Modal =
  | null
  | { type: "start" }
  | { type: "emergency" }
  | { type: "reset" }
  | { type: "schedule" }
  | { type: "recover" }
  | { type: "delete"; participantId: string; name: string };

export function AdminDashboard({
  event,
  drawAtLabel,
  participants,
  assignmentCount,
  recentActions,
  inviteCode,
}: {
  event: EventRow | null;
  drawAtLabel: string | null;
  participants: ParticipantRowData[];
  assignmentCount: number;
  recentActions: AuditRowData[];
  inviteCode: string | null;
}) {
  const [modal, setModal] = useState<Modal>(null);
  const completedCount = participants.filter((p) => p.completed).length;
  const pendingCount = participants.length - completedCount;

  if (!event) {
    return (
      <div className="relative z-[1] flex min-h-screen items-center justify-center px-5 text-center">
        <div className="flex max-w-[420px] flex-col gap-3 rounded-3xl border border-dorado/25 bg-[#14251F] p-8">
          <h1 className="font-serif text-2xl">Falta crear el evento</h1>
          <p className="text-sm text-[#B8B2A4]">
            Ejecuta <code>supabase/schema.sql</code> en el editor SQL de tu proyecto Supabase: crea las tablas y
            siembra la fila del evento.
          </p>
        </div>
      </div>
    );
  }

  const drawDone = event.status === "drawn";
  const canDelete = event.status === "open";

  return (
    <div className="relative z-[1] mx-auto flex max-w-[1240px] flex-col gap-5.5 px-5 py-8 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">
            Panel del organizador
          </span>
          <h1 className="font-serif text-4xl font-medium">El Misterio del Amigo Secreto</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-dorado/35 px-3.5 py-2 text-[13px] font-semibold text-[#E3C88C]">
            🔒︎ Sesión de administrador
          </span>
          <button
            onClick={() => logoutAdmin()}
            className="text-sm font-semibold text-[#B8B2A4] underline underline-offset-2"
          >
            Salir
          </button>
        </div>
      </div>

      <div className="grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(100%,200px),1fr))]">
        <Kpi label="Inscritos" value={`${participants.length}`} sub="total de registros" />
        <Kpi label="Completos" value={`${completedCount}`} sub="deseos y pistas listos" />
        <Kpi label="Pendientes" value={`${pendingCount}`} sub="por terminar su inscripción" />
        <Kpi
          label="Estado del sorteo"
          value={drawDone ? "Sorteado" : "Abierto"}
          sub={drawAtLabel ?? ""}
          accent
        />
      </div>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr))]">
        <div className="overflow-hidden rounded-[22px] border border-dorado/20 bg-[#0F1713]">
          <div className="flex items-center justify-between gap-2.5 border-b border-dorado/15 px-5 py-4.5">
            <span className="font-serif text-2xl">Participantes</span>
            {inviteCode && <CopyInvitationButton drawAtLabel={drawAtLabel} />}
          </div>
          <div className="min-w-[560px] overflow-x-auto">
            <div className="grid grid-cols-[1.7fr_.9fr_.7fr_.7fr_1.2fr_.9fr] gap-2.5 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[.14em] text-dorado">
              <span>Nombre</span>
              <span>Estado</span>
              <span>Deseos</span>
              <span>Pistas</span>
              <span>Inscripción</span>
              <span></span>
            </div>
            <div className="max-h-[420px] overflow-y-auto">
              {participants.length === 0 && (
                <p className="px-5 py-5 text-sm text-[#B8B2A4]">Todavía nadie se ha inscrito.</p>
              )}
              {participants.map((p) => (
                <div
                  key={p.id}
                  className="grid grid-cols-[1.7fr_.9fr_.7fr_.7fr_1.2fr_.9fr] items-center gap-2.5 border-t border-marfil/5 px-5 py-3 text-sm"
                >
                  <span className="truncate font-semibold">{p.full_name}</span>
                  <span
                    className={`w-fit rounded-full px-2.5 py-1 text-xs font-bold ${
                      p.completed ? "bg-esmeralda text-[#E3C88C]" : "bg-vino/40 text-[#F2C6CF]"
                    }`}
                  >
                    {p.completed ? "Completo" : "Incompleto"}
                  </span>
                  <span className="tabular-nums">{p.wishCount}/5</span>
                  <span className="tabular-nums">{p.clueCount}/3</span>
                  <span className="text-xs text-[#B8B2A4]">{p.createdAtLabel}</span>
                  {canDelete ? (
                    <button
                      onClick={() => setModal({ type: "delete", participantId: p.id, name: p.full_name })}
                      className="w-fit text-xs font-semibold text-[#F08A9E] underline underline-offset-2"
                    >
                      Eliminar
                    </button>
                  ) : (
                    <span />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-[22px] border border-dorado/30 bg-gradient-to-b from-esmeralda/40 to-[#102B24]/30 p-5.5">
            <div className="flex items-center justify-between gap-2.5">
              <span className="font-serif text-2xl">Sorteo</span>
              <span
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  drawDone ? "bg-esmeralda text-[#E3C88C]" : "bg-dorado/15 text-[#E3C88C]"
                }`}
              >
                {drawDone ? "Sorteado" : "Abierto"}
              </span>
            </div>
            <span className="text-sm text-[#D9D2C3]">{drawAtLabel}</span>
            <span className="text-[13px] leading-relaxed text-[#B8B2A4]">
              Reglas: uno a uno, nadie se asigna a sí mismo, sin restricciones adicionales.
            </span>
            <Button disabled={drawDone || completedCount < 3} onClick={() => setModal({ type: "start" })}>
              {drawDone ? "Sorteo ya realizado" : "Iniciar sorteo ahora"}
            </Button>
            {!drawDone && completedCount < 3 && (
              <span className="text-[13px] text-[#F08A9E]">Necesitas al menos 3 inscritos completos.</span>
            )}
            <Button variant="secondary" onClick={() => setModal({ type: "schedule" })}>
              Editar fechas
            </Button>
          </div>

          <div className="flex flex-col gap-3 rounded-[22px] border border-[#751F32]/70 bg-gradient-to-b from-vino/30 to-[#4E1220]/20 p-5.5">
            <span className="font-serif text-2xl">🔒︎ Asignaciones protegidas</span>
            <span className="text-sm leading-relaxed text-[#E6D7D9]">
              {assignmentCount > 0
                ? `${assignmentCount} parejas asignadas. Ni siquiera el organizador las ve salvo en una emergencia registrada.`
                : "Aún no existen asignaciones."}
            </span>
            <Button
              variant="ghost"
              disabled={assignmentCount === 0}
              onClick={() => setModal({ type: "emergency" })}
              className="!border-marfil/30"
            >
              Revelación de emergencia
            </Button>
            <Button
              variant="ghost"
              disabled={participants.length === 0}
              onClick={() => setModal({ type: "recover" })}
              className="!border-marfil/30"
            >
              Recuperar link de alguien
            </Button>
          </div>

          <div className="flex flex-col gap-3 rounded-[22px] border border-marfil/10 bg-[#0F1713] p-5.5">
            <span className="font-serif text-xl">Reiniciar sorteo</span>
            <span className="text-[13px] leading-relaxed text-[#8E968F]">
              Solo para pruebas: borra las asignaciones y vuelve el evento a &quot;abierto&quot;.
            </span>
            <Button
              variant="ghost"
              disabled={!drawDone}
              onClick={() => setModal({ type: "reset" })}
              className="!border-marfil/20 !text-[#8E968F]"
            >
              Reiniciar (pruebas)
            </Button>
          </div>
        </div>
      </div>

      <div className="flex max-w-[560px] flex-col gap-2.5 rounded-[22px] border border-dorado/20 bg-[#0F1713] p-5">
        <span className="font-serif text-2xl">Registro</span>
        <span className="text-sm leading-relaxed text-[#B8B2A4]">
          Últimas 20 acciones sensibles: inicio del sorteo, reinicios, recuperación de enlaces y cualquier
          revelación de emergencia.
        </span>
        {recentActions.length === 0 && <span className="text-sm text-[#7F8A80]">Sin eventos registrados.</span>}
        {recentActions.map((a) => (
          <div key={a.id} className="flex flex-col gap-0.5 border-t border-marfil/5 py-2.5 first:border-t-0">
            <div className="flex items-center gap-3">
              <span className="flex-1 text-sm">{actionLabel(a.action)}</span>
              <span className="text-xs text-[#8E968F]">{a.dateLabel}</span>
            </div>
            {a.action.startsWith("revelacion_emergencia") && (
              <span className="text-xs text-[#8E968F]">{a.action.replace("revelacion_emergencia: ", "Motivo: ")}</span>
            )}
          </div>
        ))}
      </div>

      {modal?.type === "start" && (
        <StartDrawModal participantCount={completedCount} onClose={() => setModal(null)} />
      )}
      {modal?.type === "emergency" && <EmergencyModal onClose={() => setModal(null)} />}
      {modal?.type === "reset" && <ResetModal drawDone={drawDone} onClose={() => setModal(null)} />}
      {modal?.type === "schedule" && <EditScheduleModal event={event} onClose={() => setModal(null)} />}
      {modal?.type === "recover" && <RecoverLinkModal participants={participants} onClose={() => setModal(null)} />}
      {modal?.type === "delete" && (
        <DeleteParticipantModal
          participantId={modal.participantId}
          name={modal.name}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  accent,
  mono,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-[18px] border border-dorado/20 bg-esmeralda/20 px-5 py-4.5">
      <span className="text-[13px] font-semibold text-[#B8B2A4]">{label}</span>
      <span
        className={`font-serif text-[28px] leading-tight ${accent ? "text-[#E3C88C]" : "text-marfil"} ${
          mono ? "truncate font-sans text-base" : ""
        }`}
      >
        {value}
      </span>
      <span className="text-xs text-[#B8B2A4]">{sub}</span>
    </div>
  );
}

function CopyInvitationButton({ drawAtLabel }: { drawAtLabel: string | null }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const origin = window.location.origin;
    const message = `¡Únete a El Misterio del Amigo Secreto! 🎄 Inscríbete antes del sorteo${
      drawAtLabel ? ` (${drawAtLabel})` : ""
    }: ${origin}/${
      drawAtLabel ? `\n\nEl ${drawAtLabel} entra a Mi misión y espera ahí.` : ""
    }`;
    await navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={copy}
      className="min-h-[44px] shrink-0 rounded-full border border-dorado/45 px-4 text-[13px] font-bold text-[#E3C88C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-dorado focus-visible:ring-offset-2 focus-visible:ring-offset-negro"
    >
      {copied ? "¡Copiado!" : "Copiar invitación"}
    </button>
  );
}

function StartDrawModal({ participantCount, onClose }: { participantCount: number; onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function confirm() {
    setSubmitting(true);
    const res = await startDraw();
    setSubmitting(false);
    if (!res.ok) return setError(res.error);
    onClose();
  }

  return (
    <ModalShell onClose={onClose}>
      <span className="font-serif text-3xl leading-tight">¿Iniciar el sorteo ahora?</span>
      <span className="text-[15px] leading-relaxed text-[#D9D2C3]">
        Se asignará a cada uno de los {participantCount} inscritos completos una persona para regalarle. Esta
        acción no se puede deshacer.
      </span>
      {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
      <div className="mt-1.5 flex gap-2.5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="flex-1" onClick={confirm} disabled={submitting}>
          {submitting ? "Sorteando…" : "Sí, iniciar"}
        </Button>
      </div>
    </ModalShell>
  );
}

function EmergencyModal({ onClose }: { onClose: () => void }) {
  const [password, setPassword] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pairs, setPairs] = useState<{ giver: string; receiver: string }[] | null>(null);

  async function verify() {
    setSubmitting(true);
    const res = await emergencyReveal(password, reason);
    setSubmitting(false);
    if (!res.ok) return setError(res.error);
    setPairs(res.pairs);
  }

  return (
    <ModalShell onClose={onClose} tone="vino">
      <span className="font-serif text-3xl leading-tight">Revelación de emergencia</span>
      {!pairs ? (
        <>
          <span className="text-sm leading-relaxed text-[#D9D2C3]">
            Esta acción muestra todas las parejas del sorteo y queda registrada en la bitácora con el motivo que
            escribas. Úsala solo si es necesario.
          </span>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Motivo</span>
            <Input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="¿Por qué lo necesitas?" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Confirma tu contraseña</span>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
          <Button onClick={verify} disabled={submitting}>
            {submitting ? "Verificando…" : "Revelar asignaciones"}
          </Button>
        </>
      ) : (
        <>
          {pairs.map((pair, i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-xl bg-[#0F1713] px-3.5 py-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-esmeralda text-[13px] font-extrabold text-[#E3C88C]">
                ✓
              </span>
              <span className="text-sm">
                {pair.giver} → {pair.receiver}
              </span>
            </div>
          ))}
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
        </>
      )}
    </ModalShell>
  );
}

function ResetModal({ drawDone, onClose }: { drawDone: boolean; onClose: () => void }) {
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function confirm() {
    setSubmitting(true);
    setError(null);
    const res = await resetEventAction(confirmation);
    setSubmitting(false);
    if (!res.ok) return setError(res.error);
    onClose();
  }

  return (
    <ModalShell onClose={onClose} tone="vino">
      <span className="font-serif text-3xl leading-tight">¿Reiniciar el sorteo?</span>
      <span className="text-[15px] leading-relaxed text-[#D9D2C3]">
        Esto borra todas las asignaciones actuales y vuelve a dejar el evento como &quot;abierto&quot;. Pensado solo
        para pruebas.
      </span>
      {drawDone && (
        <span className="rounded-xl border border-[#9B3248] bg-vino/40 px-3.5 py-3 text-sm font-bold text-[#F7D7DE]">
          Ya hubo sorteo. Si reinicias, todos recibirán una persona distinta.
        </span>
      )}
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">
          Escribe <span className="text-[#F08A9E]">REINICIAR</span> para confirmar
        </span>
        <Input value={confirmation} onChange={(e) => setConfirmation(e.target.value)} placeholder="REINICIAR" />
      </label>
      {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
      <div className="mt-1.5 flex gap-2.5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button
          className="flex-1"
          onClick={confirm}
          disabled={submitting || confirmation.trim().toUpperCase() !== "REINICIAR"}
        >
          {submitting ? "Reiniciando…" : "Sí, reiniciar"}
        </Button>
      </div>
    </ModalShell>
  );
}

function EditScheduleModal({ event, onClose }: { event: EventRow; onClose: () => void }) {
  const [drawAtLocal, setDrawAtLocal] = useState(() => toBogotaDatetimeLocal(event.draw_at));
  const [clueStartDate, setClueStartDate] = useState(event.clue_start_date);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function confirm() {
    setSubmitting(true);
    setError(null);
    const res = await updateEventScheduleAction(drawAtLocal, clueStartDate);
    setSubmitting(false);
    if (!res.ok) return setError(res.error);
    onClose();
  }

  return (
    <ModalShell onClose={onClose}>
      <span className="font-serif text-3xl leading-tight">Editar fechas</span>
      <span className="text-[13px] leading-relaxed text-[#B8B2A4]">
        La hora del sorteo siempre se interpreta y se muestra en hora de Colombia (America/Bogotá, UTC-5).
      </span>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Fecha y hora del sorteo</span>
        <Input type="datetime-local" value={drawAtLocal} onChange={(e) => setDrawAtLocal(e.target.value)} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-semibold">Inicio de las pistas</span>
        <Input type="date" value={clueStartDate} onChange={(e) => setClueStartDate(e.target.value)} />
      </label>
      {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
      <div className="mt-1.5 flex gap-2.5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="flex-1" onClick={confirm} disabled={submitting}>
          {submitting ? "Guardando…" : "Guardar"}
        </Button>
      </div>
    </ModalShell>
  );
}

function RecoverLinkModal({
  participants,
  onClose,
}: {
  participants: ParticipantRowData[];
  onClose: () => void;
}) {
  const [participantId, setParticipantId] = useState(participants[0]?.id ?? "");
  const [result, setResult] = useState<{ token: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  async function show() {
    setSubmitting(true);
    setError(null);
    const res = await recoverLink(participantId);
    setSubmitting(false);
    if (!res.ok) return setError(res.error);
    setResult({ token: res.token, name: res.name });
  }

  const link = result && typeof window !== "undefined" ? `${window.location.origin}/yo/${result.token}` : "";

  return (
    <ModalShell onClose={onClose}>
      <span className="font-serif text-3xl leading-tight">Recuperar link de alguien</span>
      {!result ? (
        <>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-semibold">Participante</span>
            <select
              value={participantId}
              onChange={(e) => setParticipantId(e.target.value)}
              className="h-[54px] rounded-xl border border-dorado/20 bg-[#0E1512] px-4 text-[16px] text-marfil outline-none focus:border-dorado focus:ring-2 focus:ring-dorado/20"
            >
              {participants.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
          </label>
          {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
          <Button onClick={show} disabled={submitting || !participantId}>
            {submitting ? "Buscando…" : "Mostrar enlace"}
          </Button>
        </>
      ) : (
        <>
          <span className="text-sm text-[#D9D2C3]">Enlace personal de {result.name}:</span>
          <div className="break-all rounded-xl border border-dorado/20 bg-[#0F1713] px-3.5 py-3 text-sm">{link}</div>
          <div className="flex flex-wrap gap-2.5">
            <Button
              variant="secondary"
              onClick={async () => {
                await navigator.clipboard.writeText(link);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? "¡Copiado!" : "Copiar"}
            </Button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Aquí tienes tu enlace personal: ${link}`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Button variant="secondary">Enviar por WhatsApp</Button>
            </a>
          </div>
          <Button variant="ghost" onClick={onClose} className="!border-marfil/30">
            Cerrar
          </Button>
        </>
      )}
    </ModalShell>
  );
}

function DeleteParticipantModal({
  participantId,
  name,
  onClose,
}: {
  participantId: string;
  name: string;
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function confirm() {
    setSubmitting(true);
    setError(null);
    const res = await deleteParticipantAction(participantId);
    setSubmitting(false);
    if (!res.ok) return setError(res.error);
    onClose();
  }

  return (
    <ModalShell onClose={onClose} tone="vino">
      <span className="font-serif text-3xl leading-tight">¿Eliminar a {name}?</span>
      <span className="text-[15px] leading-relaxed text-[#D9D2C3]">
        Se borrará su inscripción, sus deseos y sus pistas. Esta acción no se puede deshacer.
      </span>
      {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
      <div className="mt-1.5 flex gap-2.5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="flex-1" onClick={confirm} disabled={submitting}>
          {submitting ? "Eliminando…" : "Sí, eliminar"}
        </Button>
      </div>
    </ModalShell>
  );
}

function ModalShell({
  children,
  onClose,
  tone = "default",
}: {
  children: ReactNode;
  onClose: () => void;
  tone?: "default" | "vino";
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[85dvh] w-full max-w-[460px] flex-col gap-3.5 overflow-y-auto rounded-3xl border p-7 animate-fadeUp ${
          tone === "vino" ? "border-vino/80 bg-[#14251F]" : "border-dorado/30 bg-[#14251F]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
