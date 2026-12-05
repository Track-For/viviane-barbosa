import { ButtonLink } from "@/components/ui/Button";
import { profileLinks } from "@/data/profile";

export function FinalCta() {
  return (
    <section className="final-cta">
      <div className="site-container final-cta__inner">
        <span className="final-cta__depth" aria-hidden="true" />
        <h2>Você não precisa esperar ficar insustentável para pedir apoio</h2>
        <ButtonLink href={profileLinks.scheduling} showArrow>
          Agende sua consulta
        </ButtonLink>
      </div>
    </section>
  );
}
