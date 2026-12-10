"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useOverlayBehavior } from "@/lib/useOverlayBehavior";

export function BottomSheet({
  open,
  onClose,
  label,
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  children: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);
  useOverlayBehavior(open, onClose, sheetRef);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/70" onClick={onClose}>
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="motion-safe:animate-sheetUp fixed inset-x-0 bottom-0 mx-auto flex max-h-[85dvh] w-full max-w-app flex-col overflow-y-auto rounded-t-3xl border border-b-0 border-dorado/30 bg-gradient-to-b from-[#14251F] to-negro px-4 pt-3 outline-none"
        style={{ paddingBottom: "max(1.75rem, env(safe-area-inset-bottom))" }}
      >
        <span className="mx-auto mb-2.5 block h-1 w-10 shrink-0 rounded-full bg-marfil/25" />
        {children}
        <button
          onClick={onClose}
          className="mt-3 flex min-h-[54px] w-full shrink-0 items-center justify-center rounded-2xl border border-dorado/25 text-sm font-semibold text-marfil"
        >
          Cerrar
        </button>
      </div>
    </div>,
    document.body,
  );
}
