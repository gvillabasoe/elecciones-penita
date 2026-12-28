import { FullResetSection } from "@/components/board/FullResetSection";
import { requireBoardMember } from "@/lib/auth/current-member";
import { fullElectionResetPreview } from "@/lib/election/full-reset";

export const dynamic = "force-dynamic";

/** Reinicio extraordinario de todo el proceso electoral. */
export default async function JuntaReinicioPage() {
  await requireBoardMember();
  const preview = await fullElectionResetPreview();

  return (
    <div className="stack">
      <div className="seccion__titulo">
        <h1>Reinicio total</h1>
        <span className="chip chip--excluido">Zona de peligro</span>
      </div>

      <p className="texto-secundario" style={{ margin: 0 }}>
        Utiliza esta opción únicamente cuando sea necesario descartar por completo el proceso actual
        y volver a empezar desde cero.
      </p>

      <section className="solido tarjeta stack">
        <h2 style={{ margin: 0 }}>Elección real y pruebas</h2>
        <FullResetSection preview={preview} />
      </section>
    </div>
  );
}
