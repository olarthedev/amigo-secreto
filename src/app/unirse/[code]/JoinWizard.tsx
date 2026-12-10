"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { registerName } from "./actions";

export function JoinWizard() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [nameErr, setNameErr] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  async function submit() {
    if (!name.trim()) {
      setNameErr(true);
      return;
    }
    setSubmitting(true);
    setSubmitError(null);
    const res = await registerName(name);
    setSubmitting(false);
    if (!res.ok) {
      setSubmitError(res.error);
      return;
    }
    router.push("/inscripcion");
  }

  return (
    <div className="mx-auto flex max-w-[560px] flex-col gap-7 px-5 py-14 pb-20">
      <div className="flex flex-col items-center gap-2.5 text-center">
        <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Invitación</span>
        <h1 className="font-serif text-4xl font-medium">¿Cómo te llamas?</h1>
        <p className="max-w-[420px] text-[15px] leading-relaxed text-[#D9D2C3]">
          Escribe tu nombre y apellido para unirte al misterio.
        </p>
      </div>

      <div className="flex flex-col gap-5.5 rounded-3xl border border-dorado/20 bg-gradient-to-b from-esmeralda/30 to-[#102B24]/30 p-7 animate-fadeUp">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Nombre completo</span>
          <Input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setNameErr(false);
            }}
            placeholder="Escribe tu nombre y apellido"
            error={nameErr}
          />
          {nameErr && <span className="text-[13px] text-[#F08A9E]">Escribe tu nombre para continuar.</span>}
        </label>
        {submitError && (
          <div className="rounded-2xl border border-[#9B3248] bg-vino/35 p-4 text-[15px] text-[#F7D7DE]">
            {submitError}
          </div>
        )}
        <Button onClick={submit} disabled={submitting}>
          {submitting ? "Guardando…" : "Continuar"}
        </Button>
      </div>
    </div>
  );
}
