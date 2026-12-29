/**
 * Hemiciclo de escaños: un asiento por miembro (participación) o por voto
 * (escrutinio). Los asientos se rellenan de izquierda a derecha, sin relación
 * alguna con quién ocupa cada uno: solo representan totales ya públicos.
 */

interface Props {
  /** Color de cada asiento ocupado, en orden. */
  colors: readonly string[];
  /** Total de asientos; los que no tienen color quedan vacíos. */
  total: number;
  /** Descripción para lectores de pantalla. */
  label: string;
  children?: React.ReactNode;
}

function seatPositions(total: number) {
  const rows = total > 60 ? 5 : total > 24 ? 3 : 2;
  const radii = Array.from({ length: rows }, (_, row) => 100 - row * (rows > 3 ? 12 : 16));
  const sum = radii.reduce((a, b) => a + b, 0);
  const perRow = radii.map((radius) => Math.floor((total * radius) / sum));
  for (let index = 0; perRow.reduce((a, b) => a + b, 0) < total; index += 1) {
    perRow[index % rows]! += 1;
  }

  return radii
    .flatMap((radius, row) =>
      Array.from({ length: perRow[row]! }, (_, index) => {
        const count = perRow[row]!;
        const angle = count === 1 ? Math.PI / 2 : Math.PI - (index * Math.PI) / (count - 1);
        return { angle, x: radius * Math.cos(angle), y: -radius * Math.sin(angle) };
      })
    )
    .sort((a, b) => b.angle - a.angle);
}

export function Hemicycle({ colors, total, label, children }: Props) {
  const seats = seatPositions(Math.max(total, 1));
  const size = total > 60 ? 4.6 : 6.4;

  return (
    <div className="hemiciclo">
      <svg viewBox="-108 -108 216 116" role="img" aria-label={label}>
        {seats.map((seat, index) => (
          <circle
            key={index}
            className="hemiciclo__asiento"
            cx={seat.x.toFixed(2)}
            cy={seat.y.toFixed(2)}
            r={size}
            style={
              {
                "--asiento": colors[index],
                "--retardo": `${Math.round((index * 500) / seats.length)}ms`
              } as React.CSSProperties
            }
          />
        ))}
      </svg>
      {children ? <div className="hemiciclo__centro">{children}</div> : null}
    </div>
  );
}
