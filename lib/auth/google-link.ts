/**
 * Regla de vinculacion: la primera cuenta de Google que entra con un nombre se
 * queda con el. Una cuenta solo puede pertenecer a un miembro.
 *
 * Los nombres de la Junta son la excepcion: solo los pueden reclamar los
 * correos de BOARD_GOOGLE_EMAILS, porque quien los tenga puede borrar la
 * eleccion entera.
 */

export type LinkDecision = "ENTER" | "LINK" | "NAME_TAKEN" | "ACCOUNT_USED" | "BOARD_ONLY";

export interface LinkInput {
  googleSub: string;
  email: string;
  /** Cuenta ya vinculada al nombre elegido. */
  memberAccountSub: string | null;
  /** Miembro que ya tiene esta cuenta de Google. */
  accountOwnerId: string | null;
  memberId: string;
  isBoard: boolean;
  boardEmails: readonly string[];
}

export function parseEmails(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(/[\s,;]+/)
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
}

export function decideLink(input: LinkInput): LinkDecision {
  if (input.memberAccountSub !== null) {
    return input.memberAccountSub === input.googleSub ? "ENTER" : "NAME_TAKEN";
  }
  if (input.accountOwnerId !== null && input.accountOwnerId !== input.memberId) {
    return "ACCOUNT_USED";
  }
  if (input.isBoard && !input.boardEmails.includes(input.email)) return "BOARD_ONLY";
  return "LINK";
}

/** Mensajes para la pantalla de acceso. Solo se muestran codigos conocidos. */
export const LOGIN_ERRORS: Record<string, string> = {
  nombre: "Selecciona tu nombre antes de continuar.",
  google: "No se ha podido iniciar sesión con Google. Inténtalo de nuevo.",
  ocupado:
    "Ese nombre ya está vinculado a otra cuenta de Google. Si es el tuyo, pide a la Junta Electoral que lo desvincule.",
  "cuenta-usada": "Esa cuenta de Google ya está vinculada a otro nombre.",
  junta: "Los nombres de la Junta Electoral solo admiten sus correos autorizados."
};
