"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { WISH_PLACEHOLDERS, CLUE_PLACEHOLDERS } from "@/lib/content";
import { saveWishesStep, saveCluesStep, finishRegistration } from "./actions";

type Wish = { name: string; link: string };
type InitialWish = { position: number; title: string; link: string | null };
type InitialClue = { position: number; text: string };

function toWishState(initial: InitialWish[]): Wish[] {
  const arr: Wish[] = Array.from({ length: 5 }, () => ({ name: "", link: "" }));
  for (const w of initial) arr[w.position - 1] = { name: w.title, link: w.link ?? "" };
  return arr;
}

function toClueState(initial: InitialClue[]): string[] {
  const arr = ["", "", ""];
  for (const c of initial) arr[c.position - 1] = c.text;
  return arr;
}

export function InscripcionWizard({
  initialWishes,
  initialClues,
  completed,
  readOnly,
  clueDateLabels,
  accessToken,
  drawAtLabel,
}: {
  initialWishes: InitialWish[];
  initialClues: InitialClue[];
  completed: boolean;
  readOnly: boolean;
  clueDateLabels: string[];
  accessToken: string;
  drawAtLabel: string;
}) {
  const router = useRouter();
  const startStep = initialWishes.length < 5 ? 1 : initialClues.length < 3 ? 2 : 3;
  const [step, setStep] = useState(startStep);
  const [wishes, setWishes] = useState<Wish[]>(() => toWishState(initialWishes));
  const [wishErr, setWishErr] = useState(false);
  const [clues, setClues] = useState<string[]>(() => toClueState(initialClues));
  const [clueErr, setClueErr] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(completed);
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  const wishCount = wishes.filter((w) => w.name.trim()).length;
  const recoveryLink = origin ? `${origin}/yo/${accessToken}` : "";

  function setWish(i: number, key: keyof Wish, value: string) {
    setWishes((prev) => prev.map((w, idx) => (idx === i ? { ...w, [key]: value } : w)));
    setWishErr(false);
  }

  function setClue(i: number, value: string) {
    setClues((prev) => prev.map((c, idx) => (idx === i ? value : c)));
    setClueErr(false);
  }

  async function submitWishes() {
    if (wishCount < 5) {
      setWishErr(true);
      return;
    }
    setSaving(true);
    setError(null);
    const res = await saveWishesStep(wishes);
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setStep(2);
  }

  async function submitClues() {
    if (clues.some((c) => !c.trim())) {
      setClueErr(true);
      return;
    }
    setSaving(true);
    setError(null);
    const res = await saveCluesStep(clues);
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setStep(3);
  }

  async function confirm() {
    setSaving(true);
    setError(null);
    const res = await finishRegistration();
    setSaving(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setDone(true);
  }

  if (readOnly) {
    return (
      <div className="mx-auto flex max-w-[760px] flex-col gap-7 px-5 py-10 pb-20">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Inscripción cerrada</span>
          <h1 className="font-serif text-4xl font-medium">El sorteo ya se realizó</h1>
          <p className="max-w-[460px] text-[15px] leading-relaxed text-[#D9D2C3]">
            Tu inscripción quedó guardada tal como la dejaste. Ve a tu misión para ver a quién te tocó.
          </p>
        </div>
        <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]">
          <div className="flex flex-col gap-3 rounded-[20px] border border-dorado/20 bg-[#0F1713] p-5.5">
            <span className="text-[11px] font-bold uppercase tracking-[.2em] text-dorado">Tus deseos</span>
            {wishes
              .filter((w) => w.name.trim())
              .map((w, i) => (
                <div key={i} className="flex gap-2.5 text-[15px]">
                  <span className="font-serif font-bold text-dorado">{i + 1}.</span>
                  <span className="flex-1">{w.name}</span>
                </div>
              ))}
          </div>
          <div className="flex flex-col gap-3 rounded-[20px] border border-dorado/20 bg-[#0F1713] p-5.5">
            <span className="text-[11px] font-bold uppercase tracking-[.2em] text-dorado">Tus pistas</span>
            {clues
              .filter((c) => c.trim())
              .map((c, i) => (
                <div key={i} className="text-[15px] leading-tight text-[#D9D2C3]">
                  “{c}”
                </div>
              ))}
          </div>
        </div>
        <Button onClick={() => router.push("/mision")}>Ir a mi misión</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-7 px-5 py-10 pb-20">
      <div className="flex flex-col items-center gap-2.5 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Inscripción</span>
        <h1 className="font-serif text-4xl font-medium">Únete al misterio</h1>
      </div>

      <div className="flex items-center gap-2">
        {["Deseos", "Pistas", "Listo"].map((label, i) => {
          const n = i + 1;
          const done2 = step > n;
          const on = step === n;
          return (
            <div key={label} className="flex min-w-0 flex-1 items-center gap-2.5">
              <div
                className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
                  done2
                    ? "border-dorado bg-dorado text-negro"
                    : on
                      ? "border-dorado bg-esmeralda text-marfil"
                      : "border-marfil/20 bg-transparent text-marfil"
                }`}
              >
                {done2 ? "✓" : n}
              </div>
              <span className={`truncate text-[13px] font-semibold ${on ? "text-marfil" : "text-[#B8B2A4]"}`}>
                {label}
              </span>
              {i < 2 && <div className={`h-px min-w-2 flex-1 ${done2 ? "bg-dorado" : "bg-marfil/15"}`} />}
            </div>
          );
        })}
      </div>

      {step === 1 && (
        <div className="flex flex-col gap-5 animate-fadeUp">
          <div className="flex flex-col gap-4 rounded-3xl border border-dorado/20 bg-gradient-to-b from-esmeralda/30 to-[#102B24]/30 p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-col gap-1.5">
                <h2 className="font-serif text-3xl">Mi lista de deseos</h2>
                <span className="text-[15px] leading-relaxed text-[#D9D2C3]">
                  Escribe 5 cosas que te gustaría recibir. Si quieres, pega el enlace de dónde comprarlo.
                </span>
              </div>
              <span className="font-serif text-2xl text-[#E3C88C]">
                {wishCount}
                <span className="text-lg text-[#B8B2A4]"> / 5</span>
              </span>
            </div>
            <div className="h-1 overflow-hidden rounded bg-marfil/10">
              <div
                className="h-full rounded bg-gradient-to-r from-[#B8924A] to-[#E7CB8C] transition-[width]"
                style={{ width: `${(wishCount / 5) * 100}%` }}
              />
            </div>
            {wishes.map((w, i) => {
              const filled = !!w.name.trim();
              return (
                <div
                  key={i}
                  className={`flex flex-col gap-3 rounded-2xl border bg-[#0F1713] p-4 ${
                    wishErr && !filled ? "border-[#9B3248]" : filled ? "border-dorado/40" : "border-dorado/15"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-[30px] w-[30px] items-center justify-center rounded-full border border-dorado font-serif text-[17px] font-semibold ${
                        filled ? "bg-dorado text-negro" : "bg-transparent text-dorado"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[15px] font-bold">Deseo {i + 1}</span>
                  </div>
                  <Input
                    value={w.name}
                    onChange={(e) => setWish(i, "name", e.target.value)}
                    placeholder={WISH_PLACEHOLDERS[i]}
                    className="bg-[#132019]"
                  />
                  <label className="flex flex-col gap-1.5">
                    <span className="text-[13px] font-semibold text-[#D9D2C3]">
                      Enlace de la tienda <span className="font-medium text-[#B8B2A4]">(opcional)</span>
                    </span>
                    <Input
                      value={w.link}
                      onChange={(e) => setWish(i, "link", e.target.value)}
                      type="url"
                      placeholder="Pega aquí el link"
                      className="bg-[#132019]"
                    />
                  </label>
                </div>
              );
            })}
          </div>
          {wishErr && (
            <div className="rounded-2xl border border-[#9B3248] bg-vino/35 p-4 text-[15px] text-[#F7D7DE]">
              Te faltan {5 - wishCount} deseos. Escribe los 5 para continuar.
            </div>
          )}
          {error && (
            <div className="rounded-2xl border border-[#9B3248] bg-vino/35 p-4 text-[15px] text-[#F7D7DE]">
              {error}
            </div>
          )}
          <Button onClick={submitWishes} disabled={saving}>
            {saving ? "Guardando…" : "Continuar a mis pistas"}
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="flex flex-col gap-5 animate-fadeUp">
          <div className="relative flex flex-col gap-4.5 rounded-3xl bg-gradient-to-br from-[#F7F2E8] to-[#EDE4D2] p-7 text-[#1B231E] shadow-[0_30px_60px_rgba(0,0,0,.35)]">
            <div className="absolute -top-3.5 right-6 flex h-11 w-11 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#9B3248,#751F32_55%,#4E1220)] text-[#E3C88C] shadow-[0_4px_10px_rgba(0,0,0,.3)]">
              ✦
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-[.22em] text-vino">Mis 3 pistas</span>
              <h2 className="font-serif text-3xl font-semibold leading-tight">
                Ayuda a que te descubran, sin decir tu nombre
              </h2>
              <span className="text-[15px] leading-relaxed text-[#4C544E]">
                Después del sorteo, quien te regale recibirá una pista cada día.
              </span>
            </div>
            {clues.map((c, i) => (
              <label key={i} className="flex flex-col gap-1.5">
                <span className="flex flex-wrap justify-between gap-2 text-sm font-bold">
                  <span>Pista {i + 1}</span>
                  <span className="text-[13px] font-semibold text-vino">Se abre {clueDateLabels[i]}</span>
                </span>
                <input
                  value={c}
                  onChange={(e) => setClue(i, e.target.value)}
                  placeholder={CLUE_PLACEHOLDERS[i]}
                  className={`h-[54px] rounded-xl border bg-[#FFFDF8] px-4 text-base text-[#1B231E] outline-none focus:border-vino ${
                    clueErr && !c.trim() ? "border-[#C25A6E]" : "border-[#D8CBB0]"
                  }`}
                />
              </label>
            ))}
          </div>
          {clueErr && (
            <div className="rounded-2xl border border-[#9B3248] bg-vino/35 p-4 text-[15px] text-[#F7D7DE]">
              Escribe las 3 pistas para continuar.
            </div>
          )}
          {error && (
            <div className="rounded-2xl border border-[#9B3248] bg-vino/35 p-4 text-[15px] text-[#F7D7DE]">
              {error}
            </div>
          )}
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(1)}>
              Atrás
            </Button>
            <Button className="flex-1" onClick={submitClues} disabled={saving}>
              {saving ? "Guardando…" : "Revisar inscripción"}
            </Button>
          </div>
        </div>
      )}

      {step === 3 && !done && (
        <div className="flex flex-col gap-5 animate-fadeUp">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dorado/30 bg-gradient-to-b from-esmeralda/40 to-[#102B24]/30 p-9 text-center">
            <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#9B3248,#751F32_55%,#4E1220)] text-3xl text-[#E3C88C] shadow-[0_10px_30px_rgba(117,31,50,.5)]">
              ✦
            </div>
            <h2 className="font-serif text-3xl font-medium">Revisa tu inscripción</h2>
            <p className="max-w-[440px] text-[17px] leading-relaxed text-[#D9D2C3]">
              Así es como se guardará tu información. Si todo está bien, confirma para unirte al misterio.
            </p>
          </div>
          <div className="grid gap-3.5 [grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))]">
            <div className="flex flex-col gap-2.5 rounded-[20px] bg-gradient-to-br from-[#F7F2E8] to-[#EDE4D2] p-5.5 text-[#1B231E]">
              <span className="text-[11px] font-bold uppercase tracking-[.2em] text-vino">
                Lo que verá tu amigo secreto
              </span>
              {wishes.map((w, i) => (
                <div key={i} className="flex gap-2.5 text-[15px]">
                  <span className="font-serif font-bold text-vino">{i + 1}.</span>
                  <span className="flex-1">{w.name}</span>
                </div>
              ))}
              <span className="mt-2 text-[11px] font-bold uppercase tracking-[.2em] text-vino">Tus pistas</span>
              {clues.map((c, i) => (
                <div key={i} className="text-[15px] leading-tight">
                  “{c}”
                </div>
              ))}
            </div>
          </div>
          {error && (
            <div className="rounded-2xl border border-[#9B3248] bg-vino/35 p-4 text-[15px] text-[#F7D7DE]">
              {error}
            </div>
          )}
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setStep(2)}>
              Editar
            </Button>
            <Button className="flex-1" onClick={confirm} disabled={saving}>
              {saving ? "Guardando…" : "Confirmar inscripción"}
            </Button>
          </div>
        </div>
      )}

      {step === 3 && done && (
        <div className="flex flex-col gap-5 animate-fadeUp">
          <div className="flex flex-col items-center gap-4 rounded-3xl border border-dorado/30 bg-[radial-gradient(500px_240px_at_50%_0%,rgba(201,164,92,.18),transparent_70%),linear-gradient(180deg,rgba(23,76,60,.4),rgba(16,43,36,.3))] p-9 text-center">
            <div className="flex h-[76px] w-[76px] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#9B3248,#751F32_55%,#4E1220)] text-3xl text-[#E3C88C] shadow-[0_10px_30px_rgba(117,31,50,.5)]">
              ✦
            </div>
            <h2 className="font-serif text-4xl font-medium leading-tight">Tu participación ha sido registrada</h2>
            <p className="max-w-[440px] text-[17px] leading-relaxed text-[#D9D2C3]">
              Ahora solo queda esperar el momento en que comience el misterio.
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-[20px] border border-dorado/20 bg-[#0F1713] p-5.5">
            <span className="text-[11px] font-bold uppercase tracking-[.2em] text-dorado">
              Guarda tu enlace personal
            </span>
            <p className="text-sm leading-relaxed text-[#D9D2C3]">
              Con este enlace puedes volver a entrar en cualquier momento, incluso desde otro teléfono. Guárdalo en
              un lugar seguro.
            </p>
            <p className="text-sm leading-relaxed text-[#D9D2C3]">
              Envíatelo a ti mismo (al chat &ldquo;Tú&rdquo; en WhatsApp). Con ese link puedes volver a entrar desde
              cualquier celular.
            </p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Guardé mi enlace personal de El Misterio del Amigo Secreto: ${recoveryLink}`,
                )}`}
                target="_blank"
                rel="noreferrer"
              >
                <Button variant="secondary">Enviármelo por WhatsApp</Button>
              </a>
              <Button
                variant="ghost"
                onClick={async () => {
                  await navigator.clipboard.writeText(recoveryLink);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? "¡Copiado!" : "Copiar"}
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2.5">
            <Button className="w-full" onClick={() => router.push("/mision")}>
              Ir a mi misión
            </Button>
            <p className="text-center text-[13px] leading-relaxed text-[#B8B2A4]">
              El {drawAtLabel} entra aquí y espera: la app te avisará sola cuando empiece el sorteo.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
