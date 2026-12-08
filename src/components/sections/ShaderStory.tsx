import { Edge } from "@/components/ui/Edge";
import { Reveal } from "@/components/ui/Reveal";

export function ShaderStory() {
  return (
    <section className="story-sequence" aria-labelledby="shader-story-title">
      <Edge color="var(--page)" flip />
      <div className="site-container story-layout">
        <h2 id="shader-story-title" data-title-reveal>
          Quando seu sonho começa a custar{" "}
          <span className="highlighted-text" data-highlighted-text>
            <span className="highlighted-text__wash" data-highlighted-text-wash aria-hidden="true" />
            <span className="highlighted-text__label">sua saúde mental</span>
          </span>
        </h2>
        <Reveal>
          <article className="story-card" data-tilt>
            <h3>Saudade e falta de rede de apoio</h3>
            <p>
              Uma ligação ajuda a matar a saudade, mas faz falta ter por perto alguém com quem contar quando você
              adoece, precisa desabafar ou quer dividir uma boa notícia
            </p>
          </article>
        </Reveal>
      </div>
      <Edge color="var(--attendance-bg)" />
    </section>
  );
}
