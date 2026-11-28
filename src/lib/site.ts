export const siteConfig = {
  name: "Viviane Barbosa",
  alternateName: "Viviane Barbosa Psicologia",
  title: "Psicóloga online para brasileiros no exterior | Viviane Barbosa",
  description:
    "Psicoterapia online em português para brasileiros no exterior. Viviane Barbosa atende quem busca apoio com ansiedade, solidão, saudade e adaptação a outro país.",
  language: "pt-BR",
  locale: "pt_BR",
  themeColor: "#f5f1eb",
} as const;

function withProtocol(value: string) {
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
}

export function getSiteUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    "https://viviane-barbosa.vercel.app";

  return withProtocol(configuredUrl).replace(/\/$/, "");
}

export function getAbsoluteUrl(path = "/") {
  return new URL(path, `${getSiteUrl()}/`).toString();
}
