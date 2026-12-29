"use client";

import { useState } from "react";
import { unlinkAccountAction } from "@/app/(app)/junta-electoral/accesos/actions";
import { BoardFeedback, useBoardAction } from "@/components/board/BoardAction";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";

export interface AccessRow {
  memberId: string;
  name: string;
  email: string;
  linkedAt: string;
}

export function AccessSection({ rows }: { rows: AccessRow[] }) {
  const { state, pending, run } = useBoardAction();
  const [selected, setSelected] = useState<AccessRow | null>(null);

  return (
    <div className="stack stack--s">
      <BoardFeedback state={state} />

      {rows.length === 0 ? <p className="vacio">Todavía no ha entrado nadie con Google.</p> : null}

      {rows.map((row) => (
        <article key={row.memberId} className="solido tarjeta tarjeta--compacta stack stack--s">
          <strong>{row.name}</strong>
          <span className="texto-secundario">
            {row.email} · desde el {row.linkedAt}
          </span>
          <button
            type="button"
            className="btn btn--fantasma btn--pequeno"
            disabled={pending}
            onClick={() => setSelected(row)}
          >
            Desvincular
          </button>
        </article>
      ))}

      {selected ? (
        <ConfirmSheet
          titulo="Desvincular cuenta"
          confirmLabel="Desvincular"
          pendingLabel="Desvinculando…"
          pending={pending}
          destructive
          onConfirm={() => run(() => unlinkAccountAction(selected.memberId), () => setSelected(null))}
          onCancel={() => setSelected(null)}
        >
          <p>
            {selected.name} dejará de estar unido a {selected.email}. La próxima cuenta que entre con
            ese nombre se quedará con él.
          </p>
          <p className="texto-secundario">Si ya ha votado, su voto se mantiene y no podrá repetirse.</p>
        </ConfirmSheet>
      ) : null}
    </div>
  );
}
