"use server";

import { revalidatePath } from "next/cache";
import { requireBoardMemberOrThrow } from "@/lib/auth/current-member";
import { prisma } from "@/lib/db/prisma";
import type { BoardActionState } from "@/lib/election/action-state";
import { writeAudit } from "@/lib/election/audit";
import { getElection } from "@/lib/election/state";

export async function unlinkAccountAction(memberId: string): Promise<BoardActionState> {
  try {
    const actor = await requireBoardMemberOrThrow();
    const election = await getElection("LIVE");

    await prisma.$transaction(async (tx) => {
      const account = await tx.googleAccount.delete({ where: { memberId } });
      await writeAudit(tx, {
        electionId: election.id,
        actorMemberId: actor.id,
        action: "MEMBER_ACCESS_UNLINKED",
        entityType: "Member",
        entityId: memberId,
        metadata: { email: account.email }
      });
    });

    revalidatePath("/junta-electoral/accesos");
    return { error: null, success: "Cuenta desvinculada. Su sesión queda cerrada." };
  } catch {
    return { error: "No se ha podido desvincular la cuenta.", success: null };
  }
}
