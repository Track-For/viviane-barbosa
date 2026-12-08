import Image from "next/image";

import { ImageReveal } from "@/components/ui/ImageReveal";
import { Reveal } from "@/components/ui/Reveal";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { media } from "@/data/media";

export function EditorialGallery() {
  return (
    <section className="section editorial-gallery" aria-labelledby="editorial-gallery-title">
      <div className="site-container">
        <div className="editorial-gallery__header">
          <SplitHeading id="editorial-gallery-title" className="section-title">
            Seu espaço para respirar, elaborar e voltar para si
          </SplitHeading>
          <Reveal className="editorial-gallery__intro">
            <p>
              Fora do país, o atendimento pode acontecer em um lugar familiar, com calma, privacidade e
              presença
            </p>
          </Reveal>
        </div>

        <div className="editorial-gallery__zoom" data-zoom-section>
        <div className="editorial-gallery__grid">
          <figure className="editorial-gallery__item editorial-gallery__item--left" data-zoom-left>
            <ImageReveal mode="curtain" delay={0.08}>
              <div className="editorial-gallery__frame editorial-gallery__frame--side">
                <Image
                  src={media.optional.src}
                  alt={media.optional.alt}
                  fill
                  placeholder="blur"
                  blurDataURL={media.optional.blurDataURL}
                  sizes="(max-width: 900px) 100vw, 29vw"
                />
              </div>
            </ImageReveal>
            <figcaption className="media-caption editorial-gallery__caption">
              <span>Tempo para elaborar</span>
              <small>Uma pausa para organizar o que sente e encontrar novas palavras</small>
            </figcaption>
          </figure>

          <figure className="editorial-gallery__item editorial-gallery__item--center">
            <div className="editorial-gallery__media" data-zoom-media>
              <div className="editorial-gallery__frame editorial-gallery__frame--center">
                <Image
                  src={media.support.src}
                  alt={media.support.alt}
                  fill
                  placeholder="blur"
                  blurDataURL={media.support.blurDataURL}
                  sizes="100vw"
                />
              </div>
            </div>
            <figcaption className="media-caption editorial-gallery__caption" data-zoom-caption>
              <span>Presença e conforto</span>
              <small>Acolhimento em português, com atenção ao seu contexto</small>
            </figcaption>
          </figure>

          <figure className="editorial-gallery__item editorial-gallery__item--right" data-zoom-right>
            <ImageReveal mode="vertical" delay={0.14}>
              <div className="editorial-gallery__frame editorial-gallery__frame--side">
                <Image
                  src={media.hero.src}
                  alt={media.hero.alt}
                  fill
                  placeholder="blur"
                  blurDataURL={media.hero.blurDataURL}
                  sizes="(max-width: 900px) 100vw, 29vw"
                />
              </div>
            </ImageReveal>
            <figcaption className="media-caption editorial-gallery__caption">
              <span>Seu espaço, no seu ritmo</span>
              <small>Atendimento online de onde você estiver</small>
            </figcaption>
          </figure>
        </div>
        <div className="editorial-gallery__zoom-copy" data-zoom-copy aria-hidden="true">
          <p className="glass-panel">Um lugar calmo, no seu ritmo, de onde você estiver</p>
        </div>
        </div>
      </div>
    </section>
  );
}
