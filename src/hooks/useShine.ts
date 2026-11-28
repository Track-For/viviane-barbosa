"use client";

import { useCallback, useEffect, useRef } from "react";

const SPIN_DURATION = 3000;

/**
 * Gira o brilho da borda enquanto o botão está em hover/foco e, ao sair,
 * volta suavemente até o ângulo inicial em vez de parar de forma brusca.
 */
export function useShine<T extends HTMLElement>() {
  const gradientRef = useRef<T>(null);
  const spinRef = useRef<Animation | null>(null);
  const settleRef = useRef<Animation | null>(null);

  const start = useCallback(() => {
    const gradient = gradientRef.current;
    if (!gradient || spinRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    settleRef.current?.cancel();
    settleRef.current = null;
    spinRef.current = gradient.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
      duration: SPIN_DURATION,
      easing: "linear",
      iterations: Infinity,
    });
  }, []);

  const settle = useCallback(() => {
    const gradient = gradientRef.current;
    const spin = spinRef.current;
    if (!gradient || !spin) return;

    const currentTime = typeof spin.currentTime === "number" ? spin.currentTime : 0;
    const angle = ((currentTime % SPIN_DURATION) / SPIN_DURATION) * 360;
    spin.cancel();
    spinRef.current = null;
    settleRef.current?.cancel();

    // Continua girando no mesmo sentido até completar a volta.
    const animation = gradient.animate([{ transform: `rotate(${angle}deg)` }, { transform: "rotate(360deg)" }], {
      duration: Math.max(((360 - angle) / 360) * SPIN_DURATION * 0.5, 16),
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    });
    settleRef.current = animation;
    void animation.finished.then(
      () => {
        if (settleRef.current === animation) {
          animation.cancel();
          settleRef.current = null;
        }
      },
      () => {},
    );
  }, []);

  useEffect(
    () => () => {
      spinRef.current?.cancel();
      settleRef.current?.cancel();
    },
    [],
  );

  return {
    gradientRef,
    handlers: { onMouseEnter: start, onMouseLeave: settle, onFocus: start, onBlur: settle },
  };
}
