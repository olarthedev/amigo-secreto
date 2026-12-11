"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

const POLL_MS = 10000;

type Estado = { status: "open" | "drawn" };

/** Avisa a quien no está en /sala cuando el sorteo empieza, para que no se quede sin enterarse. */
export function DrawWatcher() {
  const router = useRouter();
  const redirectedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    async function poll() {
      if (document.hidden || redirectedRef.current) return;
      try {
        const res = await fetch("/api/estado", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data: Estado = await res.json();
        if (cancelled || redirectedRef.current) return;
        if (data.status === "drawn") {
          redirectedRef.current = true;
          router.push("/sala");
        }
      } catch {
        // Un fallo puntual de red no es grave: el siguiente intento lo resuelve.
      }
    }

    poll();
    const id = setInterval(poll, POLL_MS);
    function onVisibilityChange() {
      if (!document.hidden) poll();
    }
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelled = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [router]);

  return null;
}
