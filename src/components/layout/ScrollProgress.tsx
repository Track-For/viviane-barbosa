"use client";

import { useRef } from "react";

import { useReducedMotion } from "@/hooks/useReducedMotion";
import { afterLoadIdle, gsap, useGSAP } from "@/lib/gsap";

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (!ref.current || reduced) {
        return;
      }

      const element = ref.current;
      let tween: gsap.core.Tween | null = null;
      const cancel = afterLoadIdle(() => {
      tween = gsap.fromTo(
        element,
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: "none",
          scrollTrigger: {
            trigger: document.documentElement,
            start: "top top",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
      });
      return () => {
        cancel();
        tween?.scrollTrigger?.kill();
        tween?.kill();
      };
    },
    { scope: ref, dependencies: [reduced] },
  );

  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}
