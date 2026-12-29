import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacidad · Elecciones Peñita 2027" };

const APARTADOS = [
  {
    titulo: "Para qué sirve esta aplicación",
    texto:
      "Es una aplicación privada de la Peñita para presentar candidaturas y votar a su presidencia. Solo pueden usarla sus miembros."
  },
  {
    titulo: "Qué datos usamos de tu cuenta de Google",
    texto:
      "Al entrar con Google recibimos el identificador de tu cuenta y tu dirección de correo. Sirven únicamente para comprobar tu identidad y unir la cuenta a tu nombre. No accedemos a tus contactos, archivos, calendario ni correos."
  },
  {
    titulo: "Qué más se guarda",
    texto:
      "Tu nombre en la lista de miembros, las candidaturas que presentes y el hecho de que has votado, para impedir un segundo voto. La papeleta se guarda por separado y no contiene ninguna referencia a ti."
  },
  {
    titulo: "Quién puede verlos",
    texto:
      "La Junta Electoral puede ver qué correo está unido a cada nombre. Los datos no se venden ni se ceden a terceros. La aplicación se aloja en Vercel y la base de datos en Neon."
  },
  {
    titulo: "Cookies",
    texto: "Solo se usan las necesarias para iniciar sesión y mantenerla abierta. No hay publicidad ni analítica."
  },
  {
    titulo: "Cómo pedir el borrado",
    texto:
      "Pide a la Junta Electoral que desvincule tu cuenta de Google o que borre tus datos. También puedes retirar el acceso desde la configuración de seguridad de tu cuenta de Google."
  }
] as const;

/** Política de privacidad. Pública: Google la exige para el inicio de sesión. */
export default function PrivacidadPage() {
  return (
    <div className="app-shell">
      <main className="app-main app-main--sin-nav">
        <h1>Privacidad</h1>
        {APARTADOS.map((apartado) => (
          <section key={apartado.titulo} className="solido tarjeta stack stack--s">
            <h2>{apartado.titulo}</h2>
            <p>{apartado.texto}</p>
          </section>
        ))}
        <Link href="/login" className="btn btn--fantasma btn--bloque">
          Volver al acceso
        </Link>
      </main>
    </div>
  );
}
