/** Iniciales para el monograma de una opción: nombre y último apellido. */
export function initials(name: string): string {
  const words = name.replace(/["']/g, "").split(/\s+/).filter(Boolean);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}
