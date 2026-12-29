import Link from "next/link";
import { redirect } from "next/navigation";
import { GoogleLoginForm } from "@/components/auth/GoogleLoginForm";
import { LoginForm } from "@/components/auth/LoginForm";
import { Hemicycle } from "@/components/election/Hemicycle";
import { SetupNotice } from "@/components/system/SetupNotice";
import { getCurrentMember } from "@/lib/auth/current-member";
import { googleEnabled } from "@/lib/auth/google";
import { LOGIN_ERRORS } from "@/lib/auth/google-link";
import { prisma } from "@/lib/db/prisma";
import { collectDiagnostics } from "@/lib/system/diagnostics";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  let member = null;
  let members: { slug: string; displayName: string }[] = [];
  let failed = false;

  // Si la base de datos o la configuración fallan, se explica en lugar de
  // devolver un error de servidor sin pistas.
  try {
    member = await getCurrentMember();
    members = await prisma.member.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      select: { slug: true, displayName: true }
    });
  } catch {
    failed = true;
  }

  if (failed) {
    return <SetupNotice diagnostics={await collectDiagnostics()} />;
  }

  if (member) redirect("/eleccion");

  return (
    <div className="app-shell">
      <header className="portada oscuro">
        <Hemicycle
          total={39}
          colors={Array.from({ length: 39 }, (_, i) =>
            i < 13 ? "#ff5470" : i < 26 ? "#f4f6fb" : "#5b7cf0"
          )}
          label="Hemiciclo de la Peñita"
        />
        <p className="antetitulo">La Peñita · Noche electoral</p>
        <h1>Elecciones a la Presidencia 2027</h1>
      </header>

      <main className="app-main app-main--sin-nav app-main--portada">
        {members.length === 0 ? (
          <section className="cristal tarjeta">
            <p>
              Todavía no hay miembros en la base de datos. Ejecuta las migraciones y el seed antes de
              iniciar sesión.
            </p>
          </section>
        ) : (
          googleEnabled() ? (
            <GoogleLoginForm
              members={members}
              error={error && Object.hasOwn(LOGIN_ERRORS, error) ? LOGIN_ERRORS[error]! : null}
            />
          ) : (
            <LoginForm members={members} />
          )
        )}

        <p className="texto-secundario" style={{ textAlign: "center" }}>
          Acceso privado. No existe registro público. <Link href="/privacidad">Privacidad</Link>
        </p>
      </main>
    </div>
  );
}
