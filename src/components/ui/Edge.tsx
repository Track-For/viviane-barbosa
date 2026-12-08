/**
 * Borda ondulada entre seções (xinxa). Balança com o scroll via `--edge-shift` (MotionOrchestrator).
 * A cor é a da seção VIZINHA: no topo (`flip`), a cor da seção anterior; embaixo, a da seguinte.
 */
export function Edge({ color, flip = false }: { color: string; flip?: boolean }) {
  return (
    <div className={`edge${flip ? " edge--top" : " edge--bottom"}`} data-edge aria-hidden="true">
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" style={{ color }}>
        <path
          fill="currentColor"
          d="M0 0 H1440 V22 C1320 46 1200 50 1080 34 C960 18 840 8 720 22 C600 36 480 52 360 40 C240 28 120 18 0 30 Z"
        />
      </svg>
    </div>
  );
}
