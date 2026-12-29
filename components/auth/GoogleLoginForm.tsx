"use client";

import { useState } from "react";
import { MemberCombobox, type MemberOption } from "@/components/auth/MemberCombobox";

/** Primero se elige la persona y después se confirma con Google. */
export function GoogleLoginForm({ members, error }: { members: MemberOption[]; error: string | null }) {
  const [slug, setSlug] = useState("");
  const [leaving, setLeaving] = useState(false);

  return (
    <form
      action="/api/auth/google/start"
      method="get"
      className="cristal tarjeta stack"
      onSubmit={() => setLeaving(true)}
    >
      <p>Selecciona tu nombre y entra con tu cuenta de Google.</p>

      <MemberCombobox members={members} value={slug} onChange={setSlug} />

      {error ? (
        <p className="aviso aviso--error" role="alert">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn--bloque btn--google"
        disabled={slug.length === 0 || leaving}
        aria-busy={leaving}
      >
        <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.200l7.900 6.200C12.4 13.700 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.9 24.5c0-1.600-.100-3.100-.400-4.500H24v9h12.9c-.6 3-2.3 5.500-4.8 7.200l7.700 6c4.500-4.200 7.100-10.400 7.100-17.700z" />
          <path fill="#FBBC05" d="M10.5 28.6a14.500 14.500 0 0 1 0-9.2l-7.900-6.200a24 24 0 0 0 0 21.6z" />
          <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.2 2.300-6.300 0-11.600-4.200-13.5-10l-7.900 6.200C6.5 42.600 14.6 48 24 48z" />
        </svg>
        {leaving ? "Abriendo Google…" : "Continuar con Google"}
      </button>

      <p className="texto-secundario">
        La primera cuenta con la que entres quedará unida a tu nombre.
      </p>
    </form>
  );
}
