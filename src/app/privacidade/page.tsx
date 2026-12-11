import type { Metadata } from "next";
import { Link } from "next-view-transitions";

import { profile, profileLinks } from "@/data/profile";
import { getConfiguredValue } from "@/lib/content";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "Aviso de privacidade do site de Viviane Barbosa.",
  alternates: {
    canonical: "/privacidade",
  },
  robots: {
    index: false,
    follow: true,
  },
};

export default function PrivacyPage() {
  const professionalName = getConfiguredValue(profile.fullName) ?? profile.displayName;
  const crp = getConfiguredValue(profile.crp);
  const email = getConfiguredValue(profileLinks.email);

  return (
    <main className="legal-page">
      <article className="site-container legal-content">
        <p className="section-label">Aviso de privacidade</p>
        <h1>Como seus dados são tratados neste site.</h1>
        <p className="legal-intro">
          Este texto é uma minuta para a primeira versão e deve ser revisado antes da publicação definitiva.
        </p>

        <section>
          <h2>Dados informados por você</h2>
          <p>
            O formulário solicita nome, meio de contato e uma mensagem opcional. Não é necessário informar detalhes
            clínicos ou dados sensíveis para pedir um retorno.
          </p>
        </section>

        <section>
          <h2>Finalidade</h2>
          <p>
            Os dados são usados somente para responder ao pedido de contato e organizar informações iniciais sobre o
            atendimento.
          </p>
        </section>

        <section>
          <h2>Envio da mensagem</h2>
          <p>
            O site não mantém uma base própria para o formulário. Quando o canal oficial de WhatsApp está disponível,
            a mensagem é preparada no seu dispositivo e aberta no serviço de comunicação escolhido por você.
          </p>
        </section>

        <section>
          <h2>Rastreamento</h2>
          <p>
            O site usa o Google Tag Manager, o Google Analytics 4 e as tags de conversão do Google Ads para entender
            as visitas e medir os anúncios (por exemplo, quantas pessoas clicam para falar pelo WhatsApp). No Brasil,
            na União Europeia, no Reino Unido e na Suíça, esses cookies só são ativados se você clicar em
            &quot;Aceitar&quot; no aviso de cookies. Nos demais países, a medição começa ativa e você pode desligá-la a
            qualquer momento clicando em &quot;Recusar&quot;. Se recusar, nenhum cookie de medição ou de publicidade é
            gravado. Anúncios personalizados ficam sempre desligados. O conteúdo das mensagens e os dados do formulário não são
            enviados a essas ferramentas. Para mudar sua escolha, limpe os dados do site no navegador e o aviso
            aparecerá de novo.
          </p>
        </section>

        <section>
          <h2>Contato</h2>
          <p>
            Responsável: {professionalName}
            {crp ? `, ${crp}` : ""}. Para dúvidas sobre privacidade, use os canais indicados no site
            {email ? ` ou escreva para ${email}` : ""}.
          </p>
        </section>

        <Link className="legal-back" href="/">
          Voltar para o site
        </Link>
      </article>
    </main>
  );
}
