"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Clock3, Laptop, Mail, MessageCircle } from "lucide-react";
import { Link } from "next-view-transitions";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { profile, profileLinks } from "@/data/profile";
import { getConfiguredValue } from "@/lib/content";
import { track } from "@/lib/track";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Digite seu nome."),
  contact: z.string().trim().min(6, "Informe um WhatsApp ou e-mail válido."),
  message: z.string().trim().max(600, "Use no máximo 600 caracteres."),
  consent: z.boolean().refine(Boolean, "Confirme que leu o aviso de privacidade."),
});

type ContactFormData = z.infer<typeof contactSchema>;

export function Contact() {
  const whatsapp = getConfiguredValue(profileLinks.whatsapp);
  const email = getConfiguredValue(profileLinks.email);
  const hours = getConfiguredValue(profile.hours) ?? "Horários combinados de acordo com seu fuso";
  const [status, setStatus] = useState<"idle" | "placeholder" | "ready">("idle");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      contact: "",
      message: "",
      consent: false,
    },
  });

  const submit = async (data: ContactFormData) => {
    const message = [
      `Olá, meu nome é ${data.name}.`,
      "Gostaria de agendar uma consulta de psicoterapia online.",
      `Meu contato: ${data.contact}.`,
      data.message ? `Mensagem: ${data.message}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const url = buildWhatsAppUrl(profileLinks.whatsapp, message);

    if (!url) {
      setStatus("placeholder");
      return;
    }

    setStatus("ready");
    track("generate_lead", { form_name: "contato", lead_channel: "whatsapp" });
    track("whatsapp_click", { click_location: "formulario", link_url: url.split("?")[0] });
    // Validation is async, so some browsers (Safari, in-app browsers) block the
    // popup; fall back to opening WhatsApp in the same tab.
    // ("noopener" is not passed as a feature because it makes window.open
    // always return null, which would hide whether the popup was blocked.)
    const opened = window.open(url, "_blank");
    if (opened) {
      opened.opener = null;
    } else {
      window.location.href = url;
    }
  };

  return (
    <section id="contato" className="section contact-section">
      <div className="site-container contact-layout">
        <div className="contact-copy">
          <SectionLabel>Primeiro contato</SectionLabel>
          <h2>Conte onde você está e o que procura</h2>
          <p>
            Para saber mais sobre as sessões ou agendar sua consulta, informe seu país e fuso horário.
            Você pode usar este formulário sem compartilhar informações clínicas
          </p>

          <ul className="contact-details">
            {whatsapp ? (
              <li>
                <MessageCircle aria-hidden="true" size={19} strokeWidth={1.5} />
                <span>{whatsapp}</span>
              </li>
            ) : null}
            {email ? (
              <li>
                <Mail aria-hidden="true" size={19} strokeWidth={1.5} />
                <span>{email}</span>
              </li>
            ) : null}
            <li>
              <Laptop aria-hidden="true" size={19} strokeWidth={1.5} />
              <span>Encontros em português, onde você estiver</span>
            </li>
            <li>
              <Clock3 aria-hidden="true" size={19} strokeWidth={1.5} />
              <span>{hours}</span>
            </li>
          </ul>
        </div>

        <form className="contact-form glass-panel" onSubmit={handleSubmit(submit)} noValidate>
          <div className="field-group">
            <label htmlFor="name">Seu nome</label>
            <input id="name" type="text" autoComplete="name" {...register("name")} />
            {errors.name ? <p className="field-error">{errors.name.message}</p> : null}
          </div>

          <div className="field-group">
            <label htmlFor="contact">WhatsApp ou e-mail</label>
            <input id="contact" type="text" autoComplete="email" {...register("contact")} />
            {errors.contact ? <p className="field-error">{errors.contact.message}</p> : null}
          </div>

          <div className="field-group">
            <label htmlFor="message">Mensagem breve (opcional)</label>
            <textarea id="message" rows={4} {...register("message")} />
            {errors.message ? <p className="field-error">{errors.message.message}</p> : null}
          </div>

          <div className="consent-field">
            <label>
              <input type="checkbox" {...register("consent")} />
              <span>
                Li o <Link href="/privacidade">aviso de privacidade</Link> e autorizo o uso destes dados para retorno.
              </span>
            </label>
            {errors.consent ? <p className="field-error">{errors.consent.message}</p> : null}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Preparando mensagem" : "Agende sua consulta"}
          </Button>

          <div className="form-status" aria-live="polite">
            {status === "placeholder" ? (
              <p>Este canal está em configuração. Use outro contato disponível para solicitar atendimento.</p>
            ) : null}
            {status === "ready" ? <p>O WhatsApp foi aberto em uma nova janela.</p> : null}
          </div>
        </form>
      </div>
    </section>
  );
}
