/** Esqueleto mientras el servidor prepara la pantalla. */
export default function Loading() {
  return (
    <div className="stack" role="status">
      <span className="visualmente-oculto">Cargando…</span>
      <div className="esqueleto" style={{ height: "14rem" }} />
      <div className="esqueleto" style={{ height: "4.5rem" }} />
      <div className="esqueleto" style={{ height: "4.5rem" }} />
    </div>
  );
}
