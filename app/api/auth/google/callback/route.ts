import { NextResponse, type NextRequest } from "next/server";
import { exchangeCode, googleEnabled, OAUTH_COOKIE, OAUTH_COOKIE_PATH } from "@/lib/auth/google";
import { decideLink, parseEmails } from "@/lib/auth/google-link";
import { setSessionCookie } from "@/lib/auth/session";
import { isBoardRole } from "@/lib/authorization/board";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

interface Pending {
  state: string;
  nonce: string;
  verifier: string;
  slug: string;
}

function readPending(raw: string | undefined): Pending | null {
  try {
    const value = JSON.parse(raw ?? "") as Partial<Pending>;
    const complete = [value.state, value.nonce, value.verifier, value.slug].every(
      (item) => typeof item === "string" && item.length > 0
    );
    return complete ? (value as Pending) : null;
  } catch {
    return null;
  }
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const finish = (path: string) => {
    const response = NextResponse.redirect(new URL(path, request.url));
    response.cookies.set(OAUTH_COOKIE, "", { path: OAUTH_COOKIE_PATH, maxAge: 0 });
    return response;
  };
  const fail = (error: string) => finish(`/login?error=${error}`);

  const pending = readPending(request.cookies.get(OAUTH_COOKIE)?.value);
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  if (!googleEnabled() || !pending || !code || state !== pending.state) return fail("google");

  const identity = await exchangeCode(
    request.nextUrl.origin,
    code,
    pending.verifier,
    pending.nonce
  );
  if (!identity) return fail("google");

  const member = await prisma.member.findUnique({
    where: { slug: pending.slug },
    select: { id: true, slug: true, role: true, isActive: true, googleAccount: true }
  });
  if (!member?.isActive) return fail("nombre");

  const owner = await prisma.googleAccount.findUnique({
    where: { googleSub: identity.sub },
    select: { memberId: true }
  });

  const decision = decideLink({
    googleSub: identity.sub,
    email: identity.email,
    memberAccountSub: member.googleAccount?.googleSub ?? null,
    accountOwnerId: owner?.memberId ?? null,
    memberId: member.id,
    isBoard: isBoardRole(member.role),
    boardEmails: parseEmails(process.env.BOARD_GOOGLE_EMAILS)
  });

  if (decision === "NAME_TAKEN") return fail("ocupado");
  if (decision === "ACCOUNT_USED") return fail("cuenta-usada");
  if (decision === "BOARD_ONLY") return fail("junta");

  if (decision === "LINK") {
    try {
      await prisma.googleAccount.create({
        data: { memberId: member.id, googleSub: identity.sub, email: identity.email }
      });
    } catch {
      // Otra persona ha reclamado el nombre o la cuenta en el mismo instante.
      return fail("ocupado");
    }
  }

  await setSessionCookie(member.id, member.slug, identity.sub);
  return finish("/eleccion");
}
