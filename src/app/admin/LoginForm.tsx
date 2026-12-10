"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { loginAdmin } from "./actions";

export function LoginForm() {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function submit() {
    setSubmitting(true);
    const res = await loginAdmin(password);
    setSubmitting(false);
    if (!res.ok) setError(res.error);
  }

  return (
    <div className="relative z-[1] flex min-h-screen items-center justify-center px-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
        className="flex w-full max-w-[380px] flex-col gap-5 rounded-3xl border border-dorado/25 bg-gradient-to-b from-[#14251F] to-negro p-8"
      >
        <div className="flex flex-col gap-1.5 text-center">
          <span className="text-xs font-semibold uppercase tracking-[.24em] text-dorado">Panel del organizador</span>
          <h1 className="font-serif text-3xl">Entrar como admin</h1>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold">Contraseña</span>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            error={!!error}
            autoFocus
          />
          {error && <span className="text-[13px] text-[#F08A9E]">{error}</span>}
        </label>
        <Button type="submit" disabled={submitting}>
          {submitting ? "Entrando…" : "Entrar"}
        </Button>
      </form>
    </div>
  );
}
