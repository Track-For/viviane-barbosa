/**
 * Título de seção. A animação (clip + subida, sem dividir em palavras) liga no
 * MotionOrchestrator por `data-title-reveal`, depois do load: não pesa na hidratação.
 */
export function SplitHeading({
  children,
  className = "",
  id,
}: {
  children: string;
  className?: string;
  id?: string;
}) {
  return (
    <h2 id={id} className={className} data-title-reveal>
      {children}
    </h2>
  );
}
