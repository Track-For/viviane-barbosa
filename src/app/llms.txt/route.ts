import { profileLinks } from "@/data/profile";
import { getAbsoluteUrl, siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const content = `# ${siteConfig.alternateName}

> ${siteConfig.description}

Viviane Barbosa é psicóloga e atende brasileiros que vivem fora do Brasil. As sessões são por videochamada, em português. Os valores e os horários, considerando o fuso de cada pessoa, são combinados antes da primeira consulta.

O atendimento aborda experiências como saudade, solidão, ansiedade, dificuldade de pertencimento e adaptação a outro país. O site é informativo e não oferece atendimento de urgência.

## Atendimento
- [Página inicial](${getAbsoluteUrl("/")}): Visão geral da psicoterapia online para brasileiros no exterior.
- [Viviane Barbosa](${getAbsoluteUrl("/#sobre")}): Apresentação da psicóloga e do foco do atendimento.
- [O que vamos trabalhar](${getAbsoluteUrl("/#focos")}): Temas que podem ser abordados na psicoterapia.
- [Como funciona](${getAbsoluteUrl("/#como-funciona")}): Primeiro contato, valores, horários e início do atendimento.
- [Agende sua consulta](${profileLinks.scheduling}): Horários disponíveis para agendamento.

## Optional
- [Aviso de privacidade](${getAbsoluteUrl("/privacidade")}): Informações sobre os dados solicitados no formulário.
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Language": siteConfig.language,
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
