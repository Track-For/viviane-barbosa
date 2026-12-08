import Image from "next/image";
import { Fragment } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { BreathShader } from "@/components/webgl/BreathShader";
import { media } from "@/data/media";
import { profile } from "@/data/profile";
import { getConfiguredValue } from "@/lib/content";

const headline = "Psicoterapia para você que mora fora do Brasil";

/**
 * Hero (playbook efeitos-premium): HTML estático, a intro e o shader ligam no MotionOrchestrator.
 * As palavras do h1 já vêm separadas do servidor (sem SplitText na hidratação = menos TBT).
 */
export function Hero() {
  const crp = getConfiguredValue(profile.crp);

  return (
    <section id="inicio" className="hero-section" data-hero>
      <figure className="hero-visual">
        <div className="hero-visual__frame" data-hero-photo>
          <div className="displacement-image">
            <Image
              src={media.hero.src}
              alt={media.hero.alt}
              fill
              priority
              placeholder="blur"
              blurDataURL={media.hero.blurDataURL}
              sizes="100vw"
            />
          </div>
          <BreathShader />
        </div>
        <figcaption>Um ambiente de acolhimento, presença e escuta</figcaption>
      </figure>

      <div className="site-container hero-grid">
        <div className="hero-copy">
          <p data-hero-meta className="hero-eyebrow">
            Viviane Barbosa · Psicóloga
          </p>
          <h1 aria-label={headline}>
            {headline.split(" ").map((word, index) => (
              <Fragment key={`${word}-${index}`}>
                <span className="hero-word" aria-hidden="true">
                  <span data-hero-word>{word}</span>
                </span>{" "}
              </Fragment>
            ))}
          </h1>
          <p data-hero-meta className="hero-intro">
            Atendo online, em português, brasileiros que vivem no exterior e buscam apoio para lidar com
            a saudade, a solidão, a ansiedade ou a adaptação a um novo país
          </p>
          <div data-hero-meta className="hero-actions">
            <ButtonLink href="#sobre" variant="secondary">
              Veja como posso te ajudar
            </ButtonLink>
            <ButtonLink href="/#contato" showArrow>
              Entre em contato
            </ButtonLink>
          </div>
          <ul data-hero-meta className="hero-chips" aria-label="Sobre o atendimento">
            <li className="glass-panel">Sessões por vídeo</li>
            <li className="glass-panel">No horário do seu fuso</li>
            {crp ? <li className="glass-panel">{crp}</li> : null}
          </ul>
        </div>
      </div>
    </section>
  );
}
