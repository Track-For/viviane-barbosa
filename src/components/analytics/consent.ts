export const CONSENT_STORAGE_KEY = "cookie-consent-v1";

// Países do Espaço Econômico Europeu, Reino Unido e Suíça (GDPR e política de
// consentimento da UE do Google): lá nada é medido até o visitante aceitar.
export const CONSENT_REQUIRED_REGIONS = [
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV",
  "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE", "IS", "LI", "NO", "GB", "CH", "BR",
];

// Consent Mode v2 (2026-12-11): negado por padrão na Europa (e no Brasil, LGPD);
// nos demais países (EUA, Canadá, Japão, Austrália...) a medição começa ligada e o
// aviso continua oferecendo "Recusar". Personalização de anúncios fica sempre
// desligada (saúde mental é categoria sensível). Se a pessoa já escolheu antes, a
// escolha é aplicada antes de o GTM carregar.
export const consentDefaultScript = `
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {
  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  analytics_storage: 'denied', functionality_storage: 'granted', security_storage: 'granted',
  region: ${JSON.stringify(CONSENT_REQUIRED_REGIONS)},
  wait_for_update: 500
});
gtag('consent', 'default', {
  ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied',
  analytics_storage: 'granted', functionality_storage: 'granted', security_storage: 'granted',
  wait_for_update: 500
});
gtag('set', 'ads_data_redaction', true);
gtag('set', 'url_passthrough', true);
try {
  var c = localStorage.getItem('${CONSENT_STORAGE_KEY}');
  if (c === 'granted') {
    gtag('consent', 'update', {
      ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted'
    });
  }
} catch (e) {}
`;

export const gtmLoaderScript = (id: string) => `
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});
var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${id}');
`;
