"use client";

import { useGSAP } from "@gsap/react";
import { CustomEase } from "gsap/CustomEase";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase, useGSAP);
  CustomEase.create("calm", "M0,0 C0.16,1 0.3,1 1,1");
}

/** Tokens de movimento compartilhados (playbook efeitos-premium). */
export const motionTokens = {
  ease: "power3.out",
  easeInOut: "power3.inOut",
  duration: 0.9,
  stagger: 0.08,
} as const;

/**
 * Roda `callback` depois do `load`, quando o navegador fica livre.
 * Efeitos que não são da primeira dobra ligam aqui para não pesar no TBT do celular.
 * Devolve uma função que cancela, se o componente desmontar antes.
 */
export function afterLoadIdle(callback: () => void) {
  let cancelled = false;
  let idleId = 0;
  const run = () => {
    if (!cancelled) callback();
  };
  const schedule = () => {
    idleId =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(run, { timeout: 1800 })
        : (setTimeout(run, 400) as unknown as number);
  };
  if (document.readyState === "complete") schedule();
  else window.addEventListener("load", schedule, { once: true });
  return () => {
    cancelled = true;
    window.removeEventListener("load", schedule);
    if ("cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
    else clearTimeout(idleId);
  };
}

export { CustomEase, ScrollTrigger, SplitText, gsap, useGSAP };
