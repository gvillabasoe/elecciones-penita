import Link from "next/link";
import { BallotForm } from "@/components/voting/BallotForm";
import { CandidacyCard } from "@/components/candidacy/CandidacyCard";
import { Countdown } from "@/components/election/Countdown";
import { Hemicycle } from "@/components/election/Hemicycle";
import { StatusRefresher } from "@/components/election/StatusRefresher";
import { Timeline } from "@/components/election/Timeline";
import { ResultsBoard } from "@/components/results/ResultsBoard";
import { requireMember } from "@/lib/auth/current-member";
import { listCandidacies } from "@/lib/election/candidacy";
import { listEligibility } from "@/lib/election/eligibility";
import { prisma } from "@/lib/db/prisma";
import { participationSummary } from "@/lib/election/participation";
import {
  currentRound,
  effectiveStatus,
  findRound,
  getElection,
  hasVotingFinished,
  isVotingOpen,
  roundLabel,
  serverNow,
  settleExpiredRounds,
  STATUS_LABELS
} from "@/lib/election/state";
import { buildTimeline } from "@/lib/election/timeline";
import { publicFirstPlaceTie, publishedResults } from "@/lib/results/published";
import { formatInstant } from "@/lib/time/format";
import { hasVoted, listBallotOptions } from "@/lib/voting/vote";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{ ronda?: string }>;
}

/**
 * Pantalla Elección.
 *
 * Concentra, según el estado: información previa, línea temporal, papeleta,
 * confirmación, cuentas atrás, participación agregada, resultados publicados
 * e histórico. Solo trabaja con la elección REAL (modo LIVE).
 */
export default async function EleccionPage({ searchParams }: PageProps) {
  const member = await requireMember();
  await settleExpiredRounds("LIVE");

  const [election, now] = await Promise.all([getElection("LIVE"), serverNow()]);
  const params = await searchParams;

  const requestedNumber = Number(params.ronda);
  const requested =
    Number.isFinite(requestedNumber) && requestedNumber > 0
      ? findRound(election.rounds, requestedNumber)
      : null;

  const active = currentRound(election.rounds);
  const round = requested ?? active;
  const firstRound = findRound(election.rounds, 1);

  const status = effectiveStatus(round, now);
  const votingOpen = isVotingOpen(round, now);
  const finished = hasVotingFinished(round, now);

  const tie = firstRound ? await publicFirstPlaceTie(firstRound) : null;
  const timeline = buildTimeline({
    election,
    now,
    publicFirstPlaceTie: tie === null ? null : tie.isTie
  });

  const [census, voted, participation, results] = await Promise.all([
    prisma.member.count({ where: { isActive: true } }),
    hasVoted(round.id, member.id),
    status === "READY_TO_START" ? Promise.resolve(null) : participationSummary(round, now),
    finished ? publishedResults(round) : Promise.resolve(null)
  ]);

  return (
    <div className="stack">
      <StatusRefresher
        roundId={active.id}
        status={effectiveStatus(active, now)}
        revealStage={active.resultsRevealStage}
      />

      <section className="marcador oscuro" aria-label="Marcador de la jornada">
        <div className="marcador__cabecera">
          <div>
            <p className="antetitulo">Presidencia 2027</p>
            <h1>{roundLabel(round.roundNumber)}</h1>
          </div>
          <span className={votingOpen ? "chip chip--directo" : "chip chip--neutro"}>
            {votingOpen ? "En directo" : STATUS_LABELS[status]}
          </span>
        </div>

        {votingOpen && round.votingClosesAt ? (
          <Countdown
            targetIso={round.votingClosesAt.toISOString()}
            serverNowIso={now.toISOString()}
            totalSeconds={round.votingDurationSeconds}
            label="Cierre de urnas en"
          />
        ) : null}

        <Hemicycle
          total={participation?.eligibleVoterCount ?? census}
          colors={Array.from({ length: participation?.participationCount ?? 0 }, () => "#ff5470")}
          label={
            participation
              ? `Han participado ${participation.participationCount} de ${participation.eligibleVoterCount} miembros`
              : `${census} miembros llamados a votar`
          }
        >
          <span className="hemiciclo__cifra">
            {participation ? participation.participationCount : census}
            {participation ? <small>/{participation.eligibleVoterCount}</small> : null}
          </span>
          <span className="antetitulo">{participation ? "Han votado" : "Electores"}</span>
        </Hemicycle>

        {participation ? (
          <dl className="marcador__cifras">
            <div>
              <dt>Participación</dt>
              <dd>
                {participation.participationPercentage.toLocaleString("es-ES", {
                  maximumFractionDigits: 1
                })}
                %
              </dd>
            </div>
            <div>
              <dt>Por votar</dt>
              <dd>{participation.eligibleVoterCount - participation.participationCount}</dd>
            </div>
            <div>
              <dt>Dato</dt>
              <dd>{participation.isFinal ? "Final" : "Avance"}</dd>
            </div>
          </dl>
        ) : null}
      </section>

      {status === "READY_TO_START" ? (
        <>
          <section className="solido tarjeta stack stack--s">
            <h2 style={{ margin: 0 }}>La votación no ha comenzado</h2>
            <p style={{ margin: 0 }}>
              Cuando la Junta Electoral la inicie, podrás votar a un único miembro. Cada miembro votable
              aparece una sola vez: si ha presentado candidatura, podrás consultarla desde su opción.
            </p>
            {election.candidacyEditDeadline ? (
              <p className="texto-secundario" style={{ margin: 0 }}>
                Plazo para presentar o editar candidaturas: {formatInstant(election.candidacyEditDeadline)}
              </p>
            ) : null}
            <Link href="/presentar-candidatura" className="btn btn--principal btn--bloque">
              Presentar o editar mi candidatura
            </Link>
          </section>

          <div className="seccion__titulo">
            <h2 className="rotulo">Las candidaturas</h2>
            <Link href="/eleccion/comparar" className="btn btn--fantasma btn--pequeno">
              Comparar
            </Link>
          </div>
          <CandidacyList electionId={election.id} />
        </>
      ) : null}

      {votingOpen && round.votingClosesAt ? (
        <>
          {voted ? (
            <section className="solido tarjeta stack stack--s">
              <h2 style={{ margin: 0 }}>Tu voto está registrado</h2>
              <p style={{ margin: 0 }}>
                Gracias por participar. Tu papeleta se ha guardado por separado y no contiene ninguna
                referencia a ti, por lo que no es posible mostrarte a quién has votado.
              </p>
              <Link href="/como-funciona" className="btn btn--fantasma btn--bloque">
                Cómo se protege el anonimato
              </Link>
            </section>
          ) : (
            <section className="solido tarjeta stack">
              <div className="seccion__titulo">
                <h2 className="rotulo">Papeleta</h2>
                <Link href="/eleccion/comparar" className="btn btn--fantasma btn--pequeno">
                  Comparar candidaturas
                </Link>
              </div>
              <BallotForm roundId={round.id} options={await listBallotOptions(round.id)} />
            </section>
          )}
        </>
      ) : null}

      {finished && results ? (
        <>
          {round.resultsRevealAt && results.stage === "HIDDEN" ? (
            <Countdown
              targetIso={round.resultsRevealAt.toISOString()}
              serverNowIso={now.toISOString()}
              totalSeconds={round.resultsCountdownDurationSeconds}
              label="Los resultados se publicarán por fases"
              finishedLabel="Publicación inminente"
              useTones={false}
            />
          ) : null}

          {results.stage === "HIDDEN" ? (
            <section className="solido tarjeta stack stack--s">
              <h2 style={{ margin: 0 }}>Votación finalizada</h2>
              <p style={{ margin: 0 }}>
                El recuento está cerrado. Los resultados se publicarán por fases: primero el resto de
                posiciones, después los puestos 4 y 5 y por último el podio.
              </p>
              {voted ? null : (
                <p className="texto-secundario" style={{ margin: 0 }}>
                  No consta tu participación en esta ronda.
                </p>
              )}
            </section>
          ) : (
            <ResultsBoard results={results} roundLabel={roundLabel(round.roundNumber)} />
          )}
        </>
      ) : null}

      <Timeline timeline={timeline} />

      {election.rounds.length > 1 ? (
        <section className="solido tarjeta stack stack--s">
          <h2 style={{ margin: 0 }}>Histórico de rondas</h2>
          <div className="fila">
            {election.rounds.map((item) => (
              <Link
                key={item.id}
                href={`/eleccion?ronda=${item.roundNumber}`}
                className={
                  item.roundNumber === round.roundNumber
                    ? "btn btn--acento btn--pequeno"
                    : "btn btn--fantasma btn--pequeno"
                }
              >
                {roundLabel(item.roundNumber)}
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

async function CandidacyList({ electionId }: { electionId: string }) {
  const [candidacies, eligibility] = await Promise.all([
    listCandidacies(electionId),
    listEligibility(electionId)
  ]);

  const excluded = new Set(
    eligibility.filter((row) => !row.isEligible).map((row) => row.memberId)
  );

  if (candidacies.length === 0) {
    return <p className="vacio">Todavía no se ha presentado ninguna candidatura.</p>;
  }

  return (
    <div className="stack stack--s">
      {candidacies.map((candidacy) => (
        <CandidacyCard
          key={candidacy.id}
          candidacyId={candidacy.id}
          name={candidacy.name}
          slogan={candidacy.slogan}
          presidentName={candidacy.president.displayName}
          color={candidacy.pastelColor}
          votable={!excluded.has(candidacy.presidentId)}
        />
      ))}
    </div>
  );
}
