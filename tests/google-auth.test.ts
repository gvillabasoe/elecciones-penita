import { describe, expect, it } from "vitest";
import { readIdToken } from "@/lib/auth/google";
import { decideLink, parseEmails, type LinkInput } from "@/lib/auth/google-link";

const base: LinkInput = {
  googleSub: "g-1",
  email: "a@example.com",
  memberAccountSub: null,
  accountOwnerId: null,
  memberId: "m-1",
  isBoard: false,
  boardEmails: []
};

describe("vinculación de cuentas de Google", () => {
  it("la primera cuenta se queda con el nombre y después entra", () => {
    expect(decideLink(base)).toBe("LINK");
    expect(decideLink({ ...base, memberAccountSub: "g-1", accountOwnerId: "m-1" })).toBe("ENTER");
  });

  it("otra cuenta no puede usar un nombre ya vinculado", () => {
    expect(decideLink({ ...base, memberAccountSub: "g-2" })).toBe("NAME_TAKEN");
  });

  it("una cuenta no puede tener dos nombres", () => {
    expect(decideLink({ ...base, accountOwnerId: "m-2" })).toBe("ACCOUNT_USED");
  });

  it("los nombres de la Junta exigen un correo autorizado", () => {
    expect(decideLink({ ...base, isBoard: true })).toBe("BOARD_ONLY");
    expect(decideLink({ ...base, isBoard: true, boardEmails: parseEmails(" A@Example.com, b@x.es") })).toBe(
      "LINK"
    );
  });
});

describe("id_token", () => {
  const claims = {
    iss: "https://accounts.google.com",
    aud: "cliente",
    nonce: "n",
    exp: 200,
    email_verified: true,
    sub: "g-1",
    email: "A@Example.com"
  };
  const token = (value: object) => `x.${Buffer.from(JSON.stringify(value)).toString("base64url")}.y`;
  const expected = { clientId: "cliente", nonce: "n", nowSeconds: 100 };

  it("acepta uno válido y normaliza el correo", () => {
    expect(readIdToken(token(claims), expected)).toEqual({ sub: "g-1", email: "a@example.com" });
  });

  it.each([
    { aud: "otro" },
    { iss: "https://malo.example" },
    { nonce: "otro" },
    { exp: 50 },
    { email_verified: false }
  ])("rechaza %o", (change) => {
    expect(readIdToken(token({ ...claims, ...change }), expected)).toBeNull();
  });
});
