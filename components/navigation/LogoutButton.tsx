"use client";

import { useTransition } from "react";
import { logoutAction } from "@/app/(app)/actions";

export function LogoutButton() {
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      className="btn btn--fantasma btn-icono"
      aria-label={pending ? "Saliendo…" : "Salir"}
      aria-busy={pending}
      disabled={pending}
      onClick={() => startTransition(() => void logoutAction())}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M14 4H6v16h8M10 12h11m-4-4 4 4-4 4" />
      </svg>
    </button>
  );
}
