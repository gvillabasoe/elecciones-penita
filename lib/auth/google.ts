import { createHash, randomBytes } from "node:crypto";

/**
 * Inicio de sesion con Google (OAuth 2.0 / OpenID Connect con PKCE).
 *
 * Se activa solo cuando existen GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET;
 * mientras tanto la aplicacion sigue usando contrasenas, para que nadie se
 * quede fuera durante la configuracion.
 */

export const OAUTH_COOKIE = "penita_oauth";
export const OAUTH_COOKIE_PATH = "/api/auth/google";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

export function googleEnabled(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function redirectUri(origin: string): string {
  return `${origin}${OAUTH_COOKIE_PATH}/callback`;
}

export function newOAuthSecrets() {
  return {
    state: randomBytes(24).toString("base64url"),
    nonce: randomBytes(24).toString("base64url"),
    verifier: randomBytes(48).toString("base64url")
  };
}

export function authorizationUrl(
  origin: string,
  secrets: { state: string; nonce: string; verifier: string }
): string {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: redirectUri(origin),
    response_type: "code",
    scope: "openid email",
    state: secrets.state,
    nonce: secrets.nonce,
    code_challenge: createHash("sha256").update(secrets.verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account"
  });
  return `${AUTH_URL}?${params}`;
}

export interface GoogleIdentity {
  sub: string;
  email: string;
}

/**
 * Valida las declaraciones del id_token. La firma no se comprueba porque el
 * token llega directamente de Google por TLS, a cambio del codigo y del
 * secreto del cliente (OpenID Connect Core, 3.1.3.7).
 */
export function readIdToken(
  idToken: string,
  expected: { clientId: string; nonce: string; nowSeconds: number }
): GoogleIdentity | null {
  try {
    const claims = JSON.parse(
      Buffer.from(idToken.split(".")[1] ?? "", "base64url").toString("utf8")
    ) as Record<string, unknown>;

    const issuerOk =
      claims.iss === "https://accounts.google.com" || claims.iss === "accounts.google.com";
    if (!issuerOk || claims.aud !== expected.clientId || claims.nonce !== expected.nonce) return null;
    if (typeof claims.exp !== "number" || claims.exp <= expected.nowSeconds) return null;
    if (claims.email_verified !== true) return null;
    if (typeof claims.sub !== "string" || typeof claims.email !== "string") return null;

    return { sub: claims.sub, email: claims.email.toLowerCase() };
  } catch {
    return null;
  }
}

export async function exchangeCode(
  origin: string,
  code: string,
  verifier: string,
  nonce: string
): Promise<GoogleIdentity | null> {
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
      redirect_uri: redirectUri(origin),
      grant_type: "authorization_code",
      code_verifier: verifier
    })
  });
  if (!response.ok) return null;

  const body = (await response.json()) as { id_token?: unknown };
  if (typeof body.id_token !== "string") return null;

  return readIdToken(body.id_token, {
    clientId: process.env.GOOGLE_CLIENT_ID ?? "",
    nonce,
    nowSeconds: Math.floor(Date.now() / 1000)
  });
}
