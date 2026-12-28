"use client";

import { useState } from "react";
import { resetAllElectionsAction } from "@/app/(app)/junta-electoral/actions";
import { BoardFeedback, useBoardAction } from "@/components/board/BoardAction";
import { ConfirmSheet } from "@/components/ui/ConfirmSheet";
import type { FullElectionResetPreview } from "@/lib/election/full-reset";

interface Props {
  preview: FullElectionResetPreview;
}

const CONFIRMATION = "REINICIAR ELECCIONES";

/**
 * Zona de peligro para devolver LIVE y TEST al estado de instalación.
 *
 * La confirmación es deliberadamente doble y la frase se valida otra vez en
 * servidor. No existe ninguna variante que conserve votos, candidaturas o
 * auditoría: es un reinicio completo y atómico.
 */
export function FullResetSection({ preview }: Props) {
  const { state, pending, run } = useBoardAction();
  const [step, setStep] = useState<1 | 2 | null>(null);
  const [confirmation, setConfirmation] = useState("");

  const close = () => {
    setStep(null);
    setConfirmation("");
  };

  return (
    <div className="stack stack--s">
      <BoardFeedback state={state} />

      <div className="fila">
        <span className="chip chip--excluido texto-cifra">{preview.elections} elecciones</span>
        <span className="chip chip--neutro texto-cifra">{preview.rounds} rondas</span>
        <span className="chip chip--neutro texto-cifra">{preview.candidacies} candidaturas</span>
        <span className="chip chip--neutro texto-cifra">{preview.ballots} papeletas</span>
        <span className="chip chip--neutro texto-cifra">
          {preview.participations} participaciones
        </span>
      </div>

      <p className="texto-secundario" style={{ margin: 0 }}>
        Devuelve la elección real y la elección de prueba al mismo estado que tenían tras la
        instalación inicial.
      </p>

      <button
        type="button"
        className="btn btn--peligro btn--bloque"
        disabled={pending}
        onClick={() => setStep(1)}
      >
        Reiniciar todas las elecciones
      </button>

      {step === 1 ? (
        <ConfirmSheet
          titulo="Reinicio total de las elecciones"
          confirmLabel="Entiendo, continuar"
          cancelLabel="Cancelar"
          destructive
          onConfirm={() => setStep(2)}
          onCancel={close}
        >
          <p>
            <strong>Se eliminarán definitivamente:</strong> la elección real y la de prueba, todas
            las candidaturas y correcciones, exclusiones, rondas, opciones congeladas, papeletas,
            participaciones, temporizadores, resultados y auditoría electoral.
          </p>
          <p>
            <strong>Se conservarán:</strong> los miembros, sus contraseñas, roles y estado activo.
          </p>
          <p>
            Después se crearán de nuevo las elecciones <strong>LIVE</strong> y <strong>TEST</strong>,
            cada una con su primera vuelta pendiente, todo el censo elegible y sin plazo de
            candidaturas configurado.
          </p>
          <p className="aviso aviso--error" role="alert">
            Esta acción no se puede deshacer ni permite recuperar los datos eliminados desde la
            aplicación.
          </p>
        </ConfirmSheet>
      ) : null}

      {step === 2 ? (
        <ConfirmSheet
          titulo="Confirmación final"
          confirmLabel="Reiniciar desde cero"
          pendingLabel="Reiniciando…"
          pending={pending}
          confirmDisabled={confirmation !== CONFIRMATION}
          destructive
          onConfirm={() => run(() => resetAllElectionsAction({ confirmation }), close)}
          onCancel={close}
        >
          <p>
            Escribe exactamente <strong>{CONFIRMATION}</strong> para confirmar el borrado total.
          </p>
          <div className="campo">
            <label className="campo__etiqueta" htmlFor="reinicio-total-elecciones">
              Confirmación
            </label>
            <input
              id="reinicio-total-elecciones"
              className={
                confirmation.length > 0 && confirmation !== CONFIRMATION
                  ? "entrada entrada--invalida"
                  : "entrada"
              }
              type="text"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={confirmation}
              onChange={(input) => setConfirmation(input.target.value)}
            />
          </div>
        </ConfirmSheet>
      ) : null}
    </div>
  );
}
