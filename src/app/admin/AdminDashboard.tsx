"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { MIN_GIFT_COP } from "@/lib/content";
import { formatCOP, formatLongDate } from "@/lib/format";
import type { AdminAuditRow, EventRow } from "@/lib/types";
import type { ParticipantOverview } from "@/lib/db";
import { emergencyReveal, logoutAdmin, resetEventAction, startDraw } from "./actions";

function actionLabel(action: string) {
  if (action === "run_draw") return "Sorteo iniciado";
  if (action === "reset_event") return "Sorteo reiniciado (pruebas)";
  if (action.startsWith("revelacion_emergencia")) return "Revelación de emergencia";
  return action;
}

export function AdminDashboard({
  event,
  participants,
  assignmentCount,
  recentActions,
  inviteCode,
}: {
  event: EventRow | null;
  participants: ParticipantOverview[];
  assignmentCount: number;
  recentActions: AdminAuditRow[];
  inviteCode: string | null;
}) {
  const [modal, setModal] = useState<null | "start" | "emergency" | "reset">(null);
  const completedCount = participants.filter((p) => p.completed).length;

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
        <Kpi label="Inscritos" value={`${completedCount}/${participants.length}`} sub="completos / totales" />
        <Kpi
          label="Enlace de invitación"
          value={inviteCode ? `/unirse/${inviteCode}` : "INVITE_CODE no configurado"}
          sub="comparte este enlace"
          mono
        />
        <Kpi label="Regalo mínimo" value={formatCOP(MIN_GIFT_COP)} sub="COP" />
        <Kpi
          label="Estado del sorteo"
          value={drawDone ? "Finalizado" : "Programado"}
          sub={formatLongDate(event.draw_at)}
          accent
        />
      </div>

      <div className="grid gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,520px),1fr))]">
        <div className="overflow-hidden rounded-[22px] border border-dorado/20 bg-[#0F1713]">
          <div className="flex items-center justify-between gap-2.5 border-b border-dorado/15 px-5 py-4.5">
            <span className="font-serif text-2xl">Participantes</span>
            {inviteCode && (
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(`${window.location.origin}/unirse/${inviteCode}`);
                }}
                className="min-h-[40px] rounded-full border border-dorado/45 px-4 text-[13px] font-bold text-[#E3C88C]"
              >
                + Copiar invitación
              </button>
            )}
          </div>
          <div className="grid grid-cols-[2fr_.8fr_.8fr_.8fr] gap-2.5 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[.14em] text-dorado">
            <span>Nombre</span>
            <span>Deseos</span>
            <span>Pistas</span>
            <span>Estado</span>
          </div>
          <div className="max-h-[420px] overflow-y-auto">
            {participants.length === 0 && (
              <p className="px-5 py-5 text-sm text-[#B8B2A4]">Todavía nadie se ha inscrito.</p>
            )}
            {participants.map((p) => (
              <div
                key={p.id}
                className="grid grid-cols-[2fr_.8fr_.8fr_.8fr] items-center gap-2.5 border-t border-marfil/5 px-5 py-3 text-sm"
              >
                <span className="truncate font-semibold">{p.full_name}</span>
                <span className="tabular-nums">{p.wishCount}/5</span>
                <span className="tabular-nums">{p.clueCount}/3</span>
                <span
                  className={`w-fit rounded-full px-2.5 py-1 text-xs font-bold ${
                    p.completed ? "bg-esmeralda text-[#E3C88C]" : "bg-vino/40 text-[#F2C6CF]"
                  }`}
                >
                  {p.completed ? "Completo" : "Incompleto"}
                </span>
              </div>
            ))}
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
                {drawDone ? "Finalizado" : "Programado"}
              </span>
            </div>
            <span className="text-sm text-[#D9D2C3]">{formatLongDate(event.draw_at)}</span>
            <span className="text-[13px] leading-relaxed text-[#B8B2A4]">
              Reglas: uno a uno, nadie se asigna a sí mismo, sin restricciones adicionales.
            </span>
            <Button disabled={drawDone || completedCount < 3} onClick={() => setModal("start")}>
              {drawDone ? "Sorteo ya realizado" : "Iniciar sorteo ahora"}
            </Button>
            {!drawDone && completedCount < 3 && (
              <span className="text-[13px] text-[#F08A9E]">Necesitas al menos 3 inscritos completos.</span>
            )}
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
              onClick={() => setModal("emergency")}
              className="!border-marfil/30"
            >
              Revelación de emergencia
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
              onClick={() => setModal("reset")}
              className="!border-marfil/20 !text-[#8E968F]"
            >
              Reiniciar (pruebas)
            </Button>
          </div>
        </div>
      </div>

      <div className="flex max-w-[560px] flex-col gap-2.5 rounded-[22px] border border-dorado/20 bg-[#0F1713] p-5">
        <span className="font-serif text-2xl">Bitácora</span>
        <span className="text-sm leading-relaxed text-[#B8B2A4]">
          Registro de acciones sensibles: inicio del sorteo, reinicios y cualquier revelación de emergencia.
        </span>
        {recentActions.length === 0 && <span className="text-sm text-[#7F8A80]">Sin eventos registrados.</span>}
        {recentActions.map((a) => (
          <div key={a.id} className="flex flex-col gap-0.5 border-t border-marfil/5 py-2.5 first:border-t-0">
            <div className="flex items-center gap-3">
              <span className="flex-1 text-sm">{actionLabel(a.action)}</span>
              <span className="text-xs text-[#8E968F]">{formatLongDate(a.created_at)}</span>
            </div>
            {a.action.startsWith("revelacion_emergencia") && (
              <span className="text-xs text-[#8E968F]">{a.action.replace("revelacion_emergencia: ", "Motivo: ")}</span>
            )}
          </div>
        ))}
      </div>

      {modal === "start" && (
        <StartDrawModal participantCount={completedCount} onClose={() => setModal(null)} />
      )}
      {modal === "emergency" && <EmergencyModal onClose={() => setModal(null)} />}
      {modal === "reset" && <ResetModal onClose={() => setModal(null)} />}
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

function ResetModal({ onClose }: { onClose: () => void }) {
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function confirm() {
    setSubmitting(true);
    const res = await resetEventAction();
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
      {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
      <div className="mt-1.5 flex gap-2.5">
        <Button variant="secondary" className="flex-1" onClick={onClose}>
          Cancelar
        </Button>
        <Button className="flex-1" onClick={confirm} disabled={submitting}>
          {submitting ? "Reiniciando…" : "Sí, reiniciar"}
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
  children: React.ReactNode;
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
        className={`flex w-full max-w-[460px] flex-col gap-3.5 rounded-3xl border p-7 animate-fadeUp ${
          tone === "vino" ? "border-vino/80 bg-[#14251F]" : "border-dorado/30 bg-[#14251F]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}
