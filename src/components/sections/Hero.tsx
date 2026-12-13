import Image from "next/image";
import { Fragment } from "react";

import { ButtonLink } from "@/components/ui/Button";
import { BreathShader } from "@/components/webgl/BreathShader";
import { media } from "@/data/media";
import { profile } from "@/data/profile";
import { getConfiguredValue } from "@/lib/content";
import { profileLinks } from "@/data/profile";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const heroWhatsAppMessage = "Olá, Viviane! Vi seu site e gostaria de saber mais sobre a terapia online.";

const headline = "Psicoterapia para você que mora fora do Brasil";

/**
 * Hero (playbook efeitos-premium): HTML estático, a intro e o shader ligam no MotionOrchestrator.
 * As palavras do h1 já vêm separadas do servidor (sem SplitText na hidratação = menos TBT).
 */
export function Hero() {
  const crp = getConfiguredValue(profile.crp);
  const whatsappUrl = buildWhatsAppUrl(profileLinks.whatsapp, heroWhatsAppMessage);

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
            Viviane Barbosa · Psicóloga brasileira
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
          {/* Confiança na dobra: rosto + CRP ao lado do botão (terapia é escolher a pessoa). */}
          <div data-hero-meta className="hero-trust">
            <span className="hero-trust__avatar">
              <Image
                src={media.portrait.src}
                alt="Foto de Viviane Barbosa"
                width={96}
                height={96}
                sizes="48px"
                placeholder="blur"
                blurDataURL={media.portrait.blurDataURL}
              />
            </span>
            <p className="hero-reassure">
              Você fala direto comigo, sem compromisso, e tira suas dúvidas antes de agendar.
              {crp ? <strong> Viviane Barbosa · {crp}</strong> : null}
            </p>
          </div>
          <div data-hero-meta className="hero-actions">
            {/* Anúncio → conversa: o botão principal abre o WhatsApp direto (antes rolava até o fim da página). */}
            <ButtonLink
              href={whatsappUrl ?? "/#contato"}
              target={whatsappUrl ? "_blank" : undefined}
              rel={whatsappUrl ? "noreferrer" : undefined}
              showArrow
            >
              Conversar no WhatsApp
            </ButtonLink>
            <ButtonLink href="#sobre" variant="secondary">
              Veja como posso te ajudar
            </ButtonLink>
          </div>
          <ul data-hero-meta className="hero-chips" aria-label="Sobre o atendimento">
            <li className="glass-panel">Sessões por vídeo</li>
            <li className="glass-panel">No horário do seu fuso</li>
            <li className="glass-panel">Atendimento em português</li>
          </ul>
        </div>
      </div>
    </section>
  );
}
