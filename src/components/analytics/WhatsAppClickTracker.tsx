"use client";

import { useEffect } from "react";

import { track } from "@/lib/track";

/**
 * Envia `whatsapp_click` ao dataLayer em qualquer link para wa.me
 * (botão flutuante, cartões de contato, links no texto).
 * O formulário de contato envia o próprio evento (ver Contact.tsx).
 */
const SOURCE_KEY = "vb_origem";
const AD_MESSAGE = "Olá, Viviane! Vi seu anúncio no Google e gostaria de saber mais sobre a terapia online.";

/** Visita que chegou por anúncio do Google (gclid/gbraid/wbraid ou UTM paga do Google). */
function detectAdSource() {
  const params = new URLSearchParams(window.location.search);
  const fromGoogleAds =
    params.has("gclid") ||
    params.has("gbraid") ||
    params.has("wbraid") ||
    (params.get("utm_source") === "google" && params.get("utm_medium") === "paid");
  try {
    if (fromGoogleAds) sessionStorage.setItem(SOURCE_KEY, "google_ads");
    return sessionStorage.getItem(SOURCE_KEY);
  } catch {
    return fromGoogleAds ? "google_ads" : null;
  }
}

export function WhatsAppClickTracker() {
  useEffect(() => {
    const source = detectAdSource();
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const link = target?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null;
      if (!link) return;
      // Quem veio do anúncio manda "Vi seu anúncio no Google": a Viviane sabe de onde veio cada contato.
      if (source === "google_ads") {
        // encodeURIComponent (%20), não URLSearchParams (+), para o WhatsApp não mostrar "+" no lugar do espaço.
        link.href = `${link.href.split("?")[0]}?text=${encodeURIComponent(AD_MESSAGE)}`;
      }
      const section = link.closest("section[id]")?.id;
      track("whatsapp_click", {
        click_location: link.classList.contains("whatsapp-float") ? "botao_flutuante" : section || "outro",
        link_url: link.href.split("?")[0],
        traffic_source: source ?? "outro",
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
