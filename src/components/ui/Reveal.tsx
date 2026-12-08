import type { ReactNode } from "react";

/**
 * Bloco que entra ao rolar. A animação é feita em lote pelo MotionOrchestrator
 * (`data-reveal` + ScrollTrigger.batch), depois do load. Sem JS, aparece normal.
 * `delay` fica na assinatura por compatibilidade; o lote já escalona os blocos.
 */
export function Reveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <div className={className} data-reveal>
      {children}
    </div>
  );
}
