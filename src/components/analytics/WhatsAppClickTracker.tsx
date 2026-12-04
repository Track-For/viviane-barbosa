"use client";

import { useEffect } from "react";

import { track } from "@/lib/track";

/**
 * Envia `whatsapp_click` ao dataLayer em qualquer link para wa.me
 * (botão flutuante, cartões de contato, links no texto).
 * O formulário de contato envia o próprio evento (ver Contact.tsx).
 */
export function WhatsAppClickTracker() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const link = target?.closest?.('a[href*="wa.me/"]') as HTMLAnchorElement | null;
      if (!link) return;
      const section = link.closest("section[id]")?.id;
      track("whatsapp_click", {
        click_location: link.classList.contains("whatsapp-float") ? "botao_flutuante" : section || "outro",
        link_url: link.href.split("?")[0],
      });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
