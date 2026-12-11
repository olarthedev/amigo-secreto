"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { DrawStartOverlay } from "./DrawStartOverlay";

const POLL_MS = 10000;

type Estado = { status: "open" | "drawn" };

/** Avisa a quien no está en /sala cuando el sorteo empieza, para que no se quede sin enterarse. */
export function DrawWatcher() {
  const router = useRouter();
  const [celebrating, setCelebrating] = useState(false);
  const triggeredRef = useRef(false);

  useEffect(() => {
    if (celebrating) return;
    let cancelled = false;

    async function poll() {
      if (document.hidden || triggeredRef.current) return;
      try {
        const res = await fetch("/api/estado", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data: Estado = await res.json();
        if (cancelled || triggeredRef.current) return;
        if (data.status === "drawn") {
          triggeredRef.current = true;
          setCelebrating(true);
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
  }, [celebrating]);

  if (celebrating) return <DrawStartOverlay onDone={() => router.push("/revelacion")} />;

  return null;
}
