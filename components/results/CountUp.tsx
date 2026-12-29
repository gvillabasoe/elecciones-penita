"use client";

import { useEffect, useLayoutEffect, useRef } from "react";

interface Props {
  value: number;
  decimals?: number;
  suffix?: string;
  delayMs?: number;
}

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Cifra que "escruta" desde cero hasta su valor al aparecer.
 *
 * El servidor ya pinta el valor final; la animación es una mejora. Se omite con
 * movimiento reducido o dentro de `.sin-animacion`.
 */
export function CountUp({ value, decimals = 0, suffix = "", delayMs = 0 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const format = (n: number) =>
    n.toLocaleString("es-ES", {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }) + suffix;
  const final = format(value);

  useBrowserLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      node.closest(".sin-animacion")
    ) {
      return;
    }

    const duration = 800;
    let frame = 0;
    const start = performance.now() + delayMs;
    node.textContent = format(0);

    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      node.textContent = format(value * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      node.textContent = final;
    };
  }, [final, delayMs]);

  return (
    <>
      <span ref={ref} aria-hidden="true">
        {final}
      </span>
      <span className="visualmente-oculto">{final}</span>
    </>
  );
}
