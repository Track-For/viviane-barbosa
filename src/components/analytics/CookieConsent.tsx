"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { CONSENT_STORAGE_KEY } from "./consent";

type Choice = "granted" | "denied";

// Guarda a escolha da visita atual quando o navegador bloqueia o localStorage.
let memoryChoice: Choice | null = null;

function readChoice(): Choice | null {
  if (memoryChoice) return memoryChoice;
  try {
    const value = localStorage.getItem(CONSENT_STORAGE_KEY);
    return value === "granted" || value === "denied" ? value : null;
  } catch {
    return null;
  }
}

function applyChoice(choice: Choice) {
  memoryChoice = choice;
  try {
    localStorage.setItem(CONSENT_STORAGE_KEY, choice);
  } catch {
    // Sem armazenamento: a escolha vale só para esta visita.
  }
  window.dataLayer = window.dataLayer || [];
  // gtag precisa receber o objeto arguments, como no snippet oficial.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  function gtag(..._args: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  }
  gtag("consent", "update", {
    ad_storage: choice,
    ad_user_data: choice,
    ad_personalization: choice,
    analytics_storage: choice,
  });
  window.dataLayer.push({ event: "consent_update", consent: choice });
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// No servidor o aviso não aparece; no navegador, só se ainda não houver escolha.
const getSnapshot = () => readChoice() === null;
const getServerSnapshot = () => false;

export function CookieConsent() {
  const open = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  if (!open) return null;

  const choose = (choice: Choice) => {
    applyChoice(choice);
    listeners.forEach((listener) => listener());
  };

  return (
    <div className="cookie-consent" role="dialog" aria-live="polite" aria-label="Aviso de cookies">
      <p>
        Usamos cookies para entender as visitas ao site e medir os anúncios. Você pode aceitar ou recusar.{" "}
        <Link href="/privacidade">Aviso de privacidade</Link>
      </p>
      <div className="cookie-consent__actions">
        <button type="button" className="button-base button-secondary" onClick={() => choose("denied")}>
          <span>Recusar</span>
        </button>
        <button type="button" className="button-base button-primary" onClick={() => choose("granted")}>
          <span>Aceitar</span>
        </button>
      </div>
    </div>
  );
}
