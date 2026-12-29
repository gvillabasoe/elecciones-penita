import { Hemicycle } from "@/components/election/Hemicycle";
import { CountUp } from "@/components/results/CountUp";
import { Podium } from "@/components/results/Podium";
import { positionLabel } from "@/lib/results/ranking";
import type { PublishedResults } from "@/lib/results/published";

interface Props {
  results: PublishedResults;
  /** Etiqueta de la ronda, para no mezclar rondas en pantalla. */
  roundLabel: string;
}

/**
 * Escrutinio.
 *
 * Recibe SOLO los grupos ya publicados: el enmascarado se aplica en servidor.
 * Cada fila representa a un miembro, con su candidatura integrada cuando
 * existe. Nunca se muestran dos contadores para el mismo miembro.
 */
export function ResultsBoard({ results, roundLabel }: Props) {
  if (results.stage === "HIDDEN") return null;

  const podiumRevealed = results.stage === "PODIUM_REVEALED";
  const nonPodium = results.groups.filter((group) => group.position >= 4);
  const rows = nonPodium.flatMap((group) => group.options.map((option) => ({ group, option })));
  const total = results.totalValidVotes ?? 0;
  const maxVotes = Math.max(1, ...results.groups.map((group) => group.votes));
  // Un escaño por voto válido. Solo se colorean los grupos ya publicados.
  const seats = [...results.groups]
    .sort((a, b) => a.position - b.position)
    .flatMap((group) =>
      group.options.flatMap((option) => Array.from({ length: option.votes }, () => option.color))
    );
  // Las fases se publican de abajo arriba: lo oculto va a la izquierda.
  const colors = [...Array.from({ length: Math.max(0, total - seats.length) }), ...seats] as string[];

  return (
    <div className="stack">
      {total > 0 ? (
        <section className="marcador oscuro" aria-label={`Escrutinio · ${roundLabel}`}>
          <div className="marcador__cabecera">
            <div>
              <p className="antetitulo">{roundLabel}</p>
              <h2>Escrutinio</h2>
            </div>
            <span className={podiumRevealed ? "chip chip--neutro" : "chip chip--directo"}>
              {podiumRevealed ? "Completo" : "Por fases"}
            </span>
          </div>
          <Hemicycle
            total={total}
            colors={colors}
            label={`${seats.length} de ${total} votos ya publicados`}
          >
            <span className="hemiciclo__cifra">
              <CountUp value={total} />
            </span>
            <span className="antetitulo">{total === 1 ? "voto válido" : "votos válidos"}</span>
          </Hemicycle>
        </section>
      ) : null}

      {podiumRevealed && results.podium.length > 0 ? (
        <section className="solido oscuro tarjeta stack" aria-label={`Podio · ${roundLabel}`}>
          <div className="seccion__titulo">
            <h2 className="rotulo">Podio</h2>
            <span className="texto-secundario texto-cifra">{total} votos válidos</span>
          </div>

          <Podium
            groups={results.podium}
            totalValidVotes={total}
            tie={results.firstPlaceTie?.isTie ?? false}
          />
        </section>
      ) : null}

      {results.notices.length > 0 ? (
        <div className="stack stack--s">
          {results.notices.map((notice) => (
            <p key={notice} className="aviso" style={{ marginBottom: 0 }}>
              {notice}
            </p>
          ))}
        </div>
      ) : null}

      <section className="solido tarjeta" aria-label={`Resultados · ${roundLabel}`}>
        <div className="seccion__titulo">
          <h2 className="rotulo">{podiumRevealed ? "Resto de resultados" : "Resultados"}</h2>
          <span className="texto-secundario texto-cifra">
            {total} voto{total === 1 ? "" : "s"}
          </span>
        </div>

        {rows.length === 0 ? (
          <p className="vacio">
            {podiumRevealed
              ? "Todas las opciones con votos están en el podio."
              : "Todas las opciones de esta fase ya se han revelado."}
          </p>
        ) : (
          <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
            {rows.map(({ group, option }, index) => {
              // La animacion entra de menos a mas votos. Si no hay animaciones,
              // el orden y los numeros siguen siendo correctos.
              const delay = (rows.length - 1 - index) * 90;
              return (
                <li
                  key={option.optionId}
                  className="resultado"
                  style={
                    {
                      "--retardo": `${delay}ms`,
                      "--color-opcion": option.color
                    } as React.CSSProperties
                  }
                >
                  <span className="resultado__posicion texto-cifra">
                    {positionLabel(group.position)}
                  </span>
                  <span>
                    <span className="resultado__nombre">{option.memberName}</span>
                    <span className="resultado__meta" style={{ display: "block" }}>
                      {option.hasFormalCandidacy ? "Con candidatura" : "Sin candidatura formal"}
                      {option.candidacyName ? ` · ${option.candidacyName}` : ""}
                      {group.options.length > 1 ? " · Empate" : ""}
                    </span>
                    {option.slogan ? (
                      <span className="resultado__meta" style={{ display: "block", fontStyle: "italic" }}>
                        {option.slogan}
                      </span>
                    ) : null}
                  </span>
                  <span className="resultado__cifras">
                    <span className="resultado__pct">
                      <CountUp value={option.percentage} decimals={1} suffix=" %" delayMs={delay} />
                    </span>
                    <span className="resultado__votos">
                      {option.votes} voto{option.votes === 1 ? "" : "s"}
                    </span>
                  </span>
                  <span className="barra" aria-hidden="true">
                    <span style={{ width: `${Math.max(3, (option.votes / maxVotes) * 100)}%` }} />
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </div>
  );
}
