"use client";

import { useEffect, useState } from "react";

const query = "(prefers-reduced-motion: reduce)";

// Read the real preference on the first client render so animations are set up
// once, instead of mounting with `true` and re-running every effect after
// hydration. Safe because no component renders different markup from it.
const getInitial = () => (typeof window === "undefined" ? true : window.matchMedia(query).matches);

export function useReducedMotion() {
  const [reduced, setReduced] = useState(getInitial);

  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setReduced(media.matches);

    update();
    media.addEventListener("change", update);

    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}
