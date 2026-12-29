import Link from "next/link";
import { initials } from "@/lib/theme/initials";

interface Props {
  candidacyId: string;
  name: string;
  slogan: string;
  presidentName: string;
  color: string;
  votable?: boolean;
  deleted?: boolean;
}

/**
 * Tarjeta compacta de candidatura.
 *
 * El color pastel es persistente. La tarjeta representa una candidatura, que
 * enriquece la opción de voto de su presidente: nunca es una opción aparte.
 */
export function CandidacyCard({
  candidacyId,
  name,
  slogan,
  presidentName,
  color,
  votable = true,
  deleted = false
}: Props) {
  return (
    <Link
      href={`/candidaturas/${candidacyId}`}
      className="opcion"
      style={{ textDecoration: "none", color: "var(--principal)", borderLeft: `6px solid ${color}` }}
    >
      <span className="avatar" aria-hidden="true" style={{ background: color }}>
        {initials(presidentName)}
      </span>
      <span className="opcion__cuerpo">
        <span className="opcion__nombre">{name}</span>
        <span className="opcion__meta">«{slogan}»</span>
        <span className="opcion__insignia">{presidentName}</span>
        {deleted ? (
          <span className="chip chip--excluido">Eliminada</span>
        ) : votable ? null : (
          <span className="chip chip--excluido">No votable</span>
        )}
      </span>
    </Link>
  );
}
