import type { Prisma } from "@prisma/client";
import { isBoardRole } from "@/lib/authorization/board";
import { prisma } from "@/lib/db/prisma";
import { clearParticipationCache } from "@/lib/election/participation";
import {
  ELECTION_NAME,
  ELECTION_SLUG,
  ELECTION_TEST_NAME,
  ELECTION_TEST_SLUG
} from "@/lib/members";

/**
 * Reinicio total del proceso electoral.
 *
 * Es deliberadamente distinto del reinicio de una ronda: elimina de forma
 * atómica TODOS los datos de las elecciones LIVE y TEST y vuelve a crear el
 * estado inicial. Las cuentas de miembro, contraseñas, roles y estado activo
 * se conservan.
 *
 * Se usa TRUNCATE sobre Election con CASCADE porque las papeletas y
 * participaciones LIVE están protegidas contra DELETE por disparadores. Esta
 * operación extraordinaria no debilita esas garantías en el funcionamiento
 * normal: no existe ningún bypass permanente ni se modifica el esquema.
 */

export class FullElectionResetError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FullElectionResetError";
  }
}

export interface FullElectionResetPreview {
  elections: number;
  rounds: number;
  candidacies: number;
  correctionRequests: number;
  ballotOptions: number;
  ballots: number;
  participations: number;
  exclusions: number;
  auditEntries: number;
}

export interface FullElectionResetResult extends FullElectionResetPreview {
  membersPreserved: number;
  electionsCreated: number;
  roundsCreated: number;
  eligibilitiesCreated: number;
}

type Client = Prisma.TransactionClient | typeof prisma;

const DEFINITIONS = [
  { mode: "LIVE" as const, slug: ELECTION_SLUG, name: ELECTION_NAME },
  { mode: "TEST" as const, slug: ELECTION_TEST_SLUG, name: ELECTION_TEST_NAME }
] as const;

async function readPreview(client: Client): Promise<FullElectionResetPreview> {
  const [
    elections,
    rounds,
    candidacies,
    correctionRequests,
    ballotOptions,
    ballots,
    participations,
    exclusions,
    auditEntries
  ] = await Promise.all([
    client.election.count(),
    client.electionRound.count(),
    client.candidacy.count(),
    client.candidacyCorrectionRequest.count(),
    client.roundBallotOption.count(),
    client.ballot.count(),
    client.votingParticipation.count(),
    client.electionEligibility.count({ where: { isEligible: false } }),
    client.electionAuditLog.count()
  ]);

  return {
    elections,
    rounds,
    candidacies,
    correctionRequests,
    ballotOptions,
    ballots,
    participations,
    exclusions,
    auditEntries
  };
}

/** Datos que desaparecerían al ejecutar el reinicio total. */
export async function fullElectionResetPreview(): Promise<FullElectionResetPreview> {
  return readPreview(prisma);
}

/**
 * Borra y reconstruye las dos elecciones en una única transacción.
 *
 * Defensa en profundidad: aunque la Server Action ya exige pertenecer a la
 * Junta Electoral, aquí se vuelve a comprobar el actor dentro de la misma
 * transacción que realiza el borrado.
 */
export async function resetAllElections(actorMemberId: string): Promise<FullElectionResetResult> {
  const result = await prisma.$transaction(
    async (tx) => {
      const actor = await tx.member.findUnique({
        where: { id: actorMemberId },
        select: { role: true, isActive: true }
      });

      if (!actor || !actor.isActive || !isBoardRole(actor.role)) {
        throw new FullElectionResetError("No tienes permisos para reiniciar las elecciones.");
      }

      const members = await tx.member.findMany({
        select: { id: true },
        orderBy: { sortOrder: "asc" }
      });

      if (members.length === 0) {
        throw new FullElectionResetError(
          "No hay miembros cargados. Completa primero la instalación de la aplicación."
        );
      }

      // Bloqueo explícito: evita que entre un voto o una transición entre la
      // vista previa y el TRUNCATE. Las cuentas de miembro no se bloquean ni se
      // eliminan.
      await tx.$executeRawUnsafe(`
        LOCK TABLE
          "Election",
          "ElectionRound",
          "ElectionEligibility",
          "ElectionExclusionReason",
          "Candidacy",
          "CandidacyProposal",
          "CandidacyPromise",
          "CandidacyCorrectionRequest",
          "RoundBallotOption",
          "VotingParticipation",
          "Ballot",
          "ElectionAuditLog"
        IN ACCESS EXCLUSIVE MODE
      `);

      const preview = await readPreview(tx);

      // TRUNCATE no ejecuta los disparadores DELETE que blindan los datos LIVE.
      // CASCADE alcanza únicamente las tablas electorales que dependen de
      // Election; Member y LoginAttempt permanecen intactas.
      await tx.$executeRawUnsafe('TRUNCATE TABLE "Election" CASCADE');

      let roundsCreated = 0;
      let eligibilitiesCreated = 0;

      for (const definition of DEFINITIONS) {
        const election = await tx.election.create({
          data: {
            name: definition.name,
            slug: definition.slug,
            mode: definition.mode,
            candidacyEditDeadline: null
          },
          select: { id: true }
        });

        await tx.electionRound.create({
          data: {
            electionId: election.id,
            mode: definition.mode,
            roundNumber: 1,
            status: "READY_TO_START"
          }
        });
        roundsCreated += 1;

        const eligibilities = await tx.electionEligibility.createMany({
          data: members.map((member) => ({
            electionId: election.id,
            memberId: member.id,
            isEligible: true
          }))
        });
        eligibilitiesCreated += eligibilities.count;
      }

      return {
        ...preview,
        membersPreserved: members.length,
        electionsCreated: DEFINITIONS.length,
        roundsCreated,
        eligibilitiesCreated
      };
    },
    { timeout: 30000, maxWait: 10000 }
  );

  clearParticipationCache();
  return result;
}
