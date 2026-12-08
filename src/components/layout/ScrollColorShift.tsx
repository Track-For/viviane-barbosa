"use client";

import { afterLoadIdle, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Toggles the sage palette once the reader passes ~65% of the page.
 * The colour change itself is a short CSS transition on registered custom
 * properties (see `:root[data-scroll-tone="sage"]` in globals.css), so the
 * whole document is restyled only during that transition instead of on
 * every scroll frame.
 */
export function ScrollColorShift() {
  useGSAP(() => {
    const root = document.documentElement;
    const setTone = (tone: "base" | "sage") => {
      root.dataset.scrollTone = tone;
    };

    let trigger: ScrollTrigger | null = null;
    const cancel = afterLoadIdle(() => {
    trigger = ScrollTrigger.create({
      trigger: root,
      start: () => ScrollTrigger.maxScroll(window) * 0.65,
      end: "max",
      invalidateOnRefresh: true,
      onEnter: () => setTone("sage"),
      onLeaveBack: () => setTone("base"),
      onRefresh: (self) => setTone(self.progress > 0 ? "sage" : "base"),
    });
    });

    return () => {
      cancel();
      trigger?.kill();
      delete root.dataset.scrollTone;
    };
  });

  return null;
}
