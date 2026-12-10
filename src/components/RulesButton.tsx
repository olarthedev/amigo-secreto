"use client";

import { useState } from "react";
import { Button } from "./ui/Button";
import { RulesModal } from "./RulesModal";

export function RulesButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Conocer las reglas
      </Button>
      <RulesModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
