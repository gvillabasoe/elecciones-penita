import { NextResponse, type NextRequest } from "next/server";
import {
  authorizationUrl,
  googleEnabled,
  newOAuthSecrets,
  OAUTH_COOKIE,
  OAUTH_COOKIE_PATH
} from "@/lib/auth/google";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

/** Guarda el nombre elegido y envia a Google. */
export async function GET(request: NextRequest): Promise<NextResponse> {
  const back = (error: string) =>
    NextResponse.redirect(new URL(`/login?error=${error}`, request.url));

  if (!googleEnabled()) return back("google");

  const slug = request.nextUrl.searchParams.get("slug") ?? "";
  const member = await prisma.member.findUnique({ where: { slug }, select: { isActive: true } });
  if (!member?.isActive) return back("nombre");

  const secrets = newOAuthSecrets();
  const response = NextResponse.redirect(authorizationUrl(request.nextUrl.origin, secrets));
  // No hace falta firmarla: solo la puede escribir este navegador, y el nombre
  // que contiene se vuelve a comprobar contra la cuenta de Google al volver.
  response.cookies.set(OAUTH_COOKIE, JSON.stringify({ ...secrets, slug }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: OAUTH_COOKIE_PATH,
    maxAge: 600
  });
  return response;
}
