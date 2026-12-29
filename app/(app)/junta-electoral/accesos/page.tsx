import { AccessSection } from "@/components/board/AccessSection";
import { requireBoardMember } from "@/lib/auth/current-member";
import { googleEnabled } from "@/lib/auth/google";
import { prisma } from "@/lib/db/prisma";
import { formatInstant } from "@/lib/time/format";

export const dynamic = "force-dynamic";

/** Qué cuenta de Google está unida a cada nombre. */
export default async function AccesosPage() {
  await requireBoardMember();

  if (!googleEnabled()) {
    return (
      <div className="stack">
        <h1>Accesos</h1>
        <p className="aviso">El inicio de sesión con Google todavía no está configurado.</p>
      </div>
    );
  }

  const accounts = await prisma.googleAccount.findMany({
    include: { member: { select: { displayName: true, sortOrder: true } } },
    orderBy: { member: { sortOrder: "asc" } }
  });

  return (
    <div className="stack">
      <div className="seccion__titulo">
        <h1>Accesos</h1>
        <span className="chip chip--neutro">{accounts.length} vinculadas</span>
      </div>
      <p className="texto-secundario">
        Cada nombre queda unido a la primera cuenta de Google que entra con él. Si alguien ha usado un
        nombre que no es el suyo, desvincúlalo aquí.
      </p>
      <AccessSection
        rows={accounts.map((account) => ({
          memberId: account.memberId,
          name: account.member.displayName,
          email: account.email,
          linkedAt: formatInstant(account.linkedAt)
        }))}
      />
    </div>
  );
}
