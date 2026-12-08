import { SereneBackground } from "@/components/effects/SereneBackground";
import { ButtonLink } from "@/components/ui/Button";

export function FinalCta() {
  return (
    <section className="final-cta">
      <div className="site-container final-cta__inner" data-bg="luzes">
        <span className="final-cta__depth" aria-hidden="true" />
        <h2>Você não precisa esperar ficar insustentável para pedir apoio</h2>
        <ButtonLink href="/#contato" showArrow>
          Entre em contato
        </ButtonLink>
      </div>
      <SereneBackground />
    </section>
  );
}
