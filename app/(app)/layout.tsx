import Link from "next/link";
import { BottomNav } from "@/components/navigation/BottomNav";
import { LogoutButton } from "@/components/navigation/LogoutButton";
import { requireMember } from "@/lib/auth/current-member";
import { isBoardRole } from "@/lib/authorization/board";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const member = await requireMember();
  const isBoard = isBoardRole(member.role);

  return (
    <div className="app-shell">
      <a href="#contenido" className="salto">
        Saltar al contenido
      </a>

      <header className="app-header oscuro">
        <div className="app-header__inner">
          <Link href="/eleccion" className="app-header__marca" aria-label="Elecciones Peñita 2027, ir a la elección">
            {/* eslint-disable-next-line @next/next/no-img-element -- SVG propio, sin optimizar */}
            <img className="app-header__logo" src="/icono.svg" alt="" width={36} height={36} />
            <span className="app-header__texto">
              <span className="app-header__titulo">Elecciones Peñita</span>
              <span className="app-header__sub">
                {member.displayName}
                {isBoard ? " · Junta Electoral" : ""}
              </span>
            </span>
          </Link>
          <div className="app-header__acciones">
            <Link href="/como-funciona" className="btn btn--fantasma btn-icono" aria-label="Cómo funciona">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.500 1.2-1.5 2.4M12 18h.01" />
              </svg>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main id="contenido" tabIndex={-1} className="app-main">
        {children}
      </main>

      <BottomNav isBoard={isBoard} />
    </div>
  );
}
