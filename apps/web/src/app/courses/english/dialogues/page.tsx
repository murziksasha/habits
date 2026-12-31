import { Suspense } from "react";
import { DialoguesClient } from "./dialogues-client";

/** English voice & text role-play dialogues (CEFR A1–C1) — RSC shell. */
export default function EnglishDialoguesPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl py-8 text-sm font-bold text-ink-muted">Loading…</div>}>
      <DialoguesClient />
    </Suspense>
  );
}
