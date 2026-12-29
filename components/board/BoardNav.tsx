"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/** Navegacion interna de la Junta Electoral. No anade pestanas principales. */
const ITEMS = [
  { href: "/junta-electoral", label: "Resumen" },
  { href: "/junta-electoral/candidaturas", label: "Candidaturas" },
  { href: "/junta-electoral/censo", label: "Censo" },
  { href: "/junta-electoral/accesos", label: "Accesos" },
  { href: "/junta-electoral/votacion", label: "Votación" },
  { href: "/junta-electoral/resultados", label: "Resultados" },
  { href: "/junta-electoral/auditoria", label: "Auditoría" },
  { href: "/junta-electoral/pruebas", label: "Pruebas" },
  { href: "/junta-electoral/reinicio", label: "Reinicio" }
] as const;

export function BoardNav() {
  const pathname = usePathname();

  const navRef = useRef<HTMLElement>(null);

  // La pestaña activa queda siempre a la vista, sin mover la página.
  useEffect(() => {
    const nav = navRef.current;
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active) return;
    nav.scrollLeft = active.offsetLeft - nav.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  return (
    <nav ref={navRef} className="sub-nav" aria-label="Secciones de la Junta Electoral">
      {ITEMS.map((item) => {
        const active =
          item.href === "/junta-electoral"
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={active ? "sub-nav__enlace sub-nav__enlace--activo" : "sub-nav__enlace"}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
