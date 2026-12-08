"use client";

import Lenis from "lenis";
import { useRef, type ReactNode } from "react";

import { afterLoadIdle, gsap, motionTokens, ScrollTrigger, SplitText, useGSAP } from "@/lib/gsap";

/**
 * Orquestrador de movimento (playbook `efeitos-premium.md`).
 * Os efeitos ligam por atributos data-*: a página continua HTML estático e legível sem JS.
 *
 * - Lenis só no desktop com mouse e sem movimento reduzido (dany-brandao). No celular, scroll nativo.
 * - Só a intro do hero roda na hora. O resto liga depois do `load`, com o navegador livre (lição do Carro de Boi).
 * - Vidro líquido (filtro SVG no backdrop-filter) só no Chromium: `html.has-liquid`.
 *
 * Não toca no dataLayer: o rastreamento fica em `components/analytics` e `lib/track.ts`.
 */
export function MotionOrchestrator({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const scope = root.current;
      if (!scope) return;
      const html = document.documentElement;

      const brands =
        (navigator as Navigator & { userAgentData?: { brands: { brand: string }[] } }).userAgentData?.brands ?? [];
      if (brands.some((b) => b.brand === "Chromium")) html.classList.add("has-liquid");

      const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const pointerFine = matchMedia("(pointer: fine)").matches;
      const desktop = innerWidth >= 1024;
      const media = gsap.matchMedia();
      const cleanups: Array<() => void> = [];

      // ---------- Lenis: só desktop com mouse ----------
      let lenis: Lenis | null = null;
      let ticker: ((t: number) => void) | null = null;
      if (!reduced && pointerFine && desktop) {
        lenis = new Lenis({ autoRaf: false, duration: 1.05, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        ticker = (t: number) => lenis?.raf(t * 1000);
        gsap.ticker.add(ticker);
        gsap.ticker.lagSmoothing(0);
        html.classList.add("lenis-on");
      }

      // ---------- Âncoras (mesma página): Lenis no desktop, nativo no celular ----------
      const scrollToHash = (hash: string, immediate = false) => {
        const id = decodeURIComponent(hash.replace(/^#/, ""));
        const target = id ? document.getElementById(id) : null;
        if (!target) return false;
        if (lenis) lenis.scrollTo(target, { offset: -88, immediate, duration: immediate ? 0 : 1.05 });
        else target.scrollIntoView({ behavior: reduced || immediate ? "auto" : "smooth" });
        return true;
      };
      const onAnchor = (event: MouseEvent) => {
        const anchor = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href*='#']");
        if (!anchor) return;
        const destination = new URL(anchor.href, location.href);
        if (destination.pathname !== location.pathname || !destination.hash) return;
        if (!document.getElementById(decodeURIComponent(destination.hash.slice(1)))) return;
        event.preventDefault();
        history.pushState(null, "", destination.hash);
        scrollToHash(destination.hash);
      };
      document.addEventListener("click", onAnchor);

      // ---------- Intro do hero (talita): roda já, é a primeira dobra ----------
      media.add("(prefers-reduced-motion: no-preference)", () => {
        html.classList.add("motion-ready");
        const intro = gsap.timeline({ defaults: { ease: motionTokens.ease } });
        intro.fromTo(
          "[data-hero-photo] img",
          { scale: 1.14 },
          { scale: 1.04, duration: 1.6, ease: motionTokens.easeInOut },
          0,
        );
        // y: 0 zera o translateY que o CSS usa para esconder as palavras antes do JS
        intro.fromTo(
          "[data-hero-word]",
          { y: 0, yPercent: 115 },
          { y: 0, yPercent: 0, duration: 0.95, stagger: 0.04 },
          0.15,
        );
        intro.fromTo(
          "[data-hero-meta]",
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, stagger: 0.09 },
          "-=0.6",
        );
      });

      // ---------- O resto liga depois do load ----------
      const enhance = () =>
        media.add("(prefers-reduced-motion: no-preference)", () => {
          // Títulos com clip (dany). opacity, nunca autoAlpha (heading-order no Lighthouse)
          gsap.utils.toArray<HTMLElement>("[data-title-reveal]", scope).forEach((title) => {
            gsap.fromTo(
              title,
              { yPercent: 24, clipPath: "inset(0 0 100% 0)", opacity: 0 },
              {
                yPercent: 0,
                clipPath: "inset(0 0 -20% 0)",
                opacity: 1,
                duration: 1.05,
                ease: "power4.out",
                clearProps: "clipPath,transform",
                scrollTrigger: { trigger: title, start: "top 88%", once: true },
              },
            );
          });

          // Blocos em lote (dany: ScrollTrigger.batch)
          ScrollTrigger.batch(scope.querySelectorAll("[data-reveal]"), {
            start: "top 90%",
            once: true,
            onEnter: (els) =>
              gsap.fromTo(
                els,
                { y: 32, opacity: 0 },
                { y: 0, opacity: 1, stagger: 0.08, duration: 0.8, ease: motionTokens.ease, clearProps: "transform" },
              ),
          });

          // Marca-texto (talita)
          gsap.utils.toArray<HTMLElement>("[data-highlighted-text]", scope).forEach((hl) => {
            const wash = hl.querySelector<HTMLElement>("[data-highlighted-text-wash]");
            if (!wash) return;
            gsap.fromTo(
              wash,
              { scaleX: 0, transformOrigin: "left center" },
              {
                scaleX: 1,
                duration: 0.9,
                delay: 0.2,
                ease: motionTokens.ease,
                scrollTrigger: { trigger: hl, start: "top 82%", once: true },
              },
            );
          });

          // Manifesto: palavras acendem com o scroll (talita). aria "none": "auto" reprova no Lighthouse
          gsap.utils.toArray<HTMLElement>("[data-manifesto]", scope).forEach((manifesto) => {
            let split: SplitText | null = null;
            let tween: gsap.core.Tween | null = null;
            ScrollTrigger.create({
              trigger: manifesto,
              start: "top bottom+=400",
              once: true,
              onEnter: () => {
                split = SplitText.create(manifesto, { type: "words", wordsClass: "manifesto-word", aria: "none" });
                tween = gsap.fromTo(
                  split.words,
                  { opacity: 0.16 },
                  {
                    opacity: 1,
                    stagger: 0.05,
                    ease: "none",
                    scrollTrigger: { trigger: manifesto, start: "top 82%", end: "bottom 50%", scrub: 0.6 },
                  },
                );
              },
            });
            cleanups.push(() => {
              tween?.scrollTrigger?.kill();
              tween?.kill();
              split?.revert();
            });
          });

          // Cartões que sobem no scrub (xinxa)
          gsap.utils.toArray<HTMLElement>("[data-rise]", scope).forEach((card, i) => {
            gsap.fromTo(
              card,
              { y: desktop ? 60 + (i % 3) * 24 : 22 },
              { y: 0, ease: "none", scrollTrigger: { trigger: card, start: "top 98%", end: "top 58%", scrub: 0.6 } },
            );
          });

          // Bordas onduladas que balançam com o scroll (xinxa --edge-shift)
          const edges = gsap.utils.toArray<HTMLElement>("[data-edge]", scope);
          if (edges.length) {
            const shift = () =>
              edges.forEach((edge) =>
                edge.style.setProperty(
                  "--edge-shift",
                  `${gsap.utils.clamp(-16, 16, edge.getBoundingClientRect().top * 0.03)}px`,
                ),
              );
            ScrollTrigger.create({ start: 0, end: "max", onUpdate: shift });
            shift();
          }

          // Zoom que cobre a tela (dany zoom-section): só desktop
          media.add("(min-width: 901px)", () => {
            const zoom = scope.querySelector<HTMLElement>("[data-zoom-section]");
            const zoomMedia = zoom?.querySelector<HTMLElement>("[data-zoom-media]");
            if (!zoom || !zoomMedia) return;
            html.classList.add("zoom-on");
            ScrollTrigger.refresh();
            const cover = () =>
              Math.max(innerWidth / zoomMedia.offsetWidth, innerHeight / zoomMedia.offsetHeight) * 1.035;
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: zoom,
                start: "top top",
                end: "bottom bottom",
                scrub: 1,
                invalidateOnRefresh: true,
              },
            });
            tl.fromTo(
              zoomMedia,
              { clipPath: "inset(0% 0% 0% 0% round 6px)", scale: 1 },
              { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: cover, duration: 1, ease: "none" },
              0,
            )
              .to("[data-zoom-left]", { xPercent: -70, opacity: 0, duration: 0.5, ease: "none" }, 0.04)
              .to("[data-zoom-right]", { xPercent: 70, opacity: 0, duration: 0.5, ease: "none" }, 0.04)
              .to("[data-zoom-caption]", { opacity: 0, duration: 0.2, ease: "none" }, 0)
              .fromTo("[data-zoom-copy]", { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }, 0.66);
            const img = zoomMedia.querySelector("img");
            if (img) tl.fromTo(img, { scale: 1.16 }, { scale: 1.01, duration: 1, ease: "none" }, 0);
            return () => {
              html.classList.remove("zoom-on");
            };
          });

          // Celular: cartões empilhados que encolhem (talita)
          media.add("(max-width: 900px)", () => {
            const cards = gsap.utils.toArray<HTMLElement>("[data-stack]", scope);
            cards.slice(0, -1).forEach((card, i) => {
              gsap.to(card, {
                scale: 0.93,
                opacity: 0.6,
                transformOrigin: "center top",
                ease: "none",
                scrollTrigger: { trigger: cards[i + 1], start: "top 82%", end: "top 26%", scrub: 0.6 },
              });
            });
          });

          // Ponteiro fino: tilt com brilho do vidro (dany)
          if (pointerFine && desktop) {
            gsap.utils.toArray<HTMLElement>("[data-tilt]", scope).forEach((card) => {
              gsap.set(card, { transformPerspective: 1100 });
              const move = (e: PointerEvent) => {
                const b = card.getBoundingClientRect();
                const x = ((e.clientX - b.left) / b.width - 0.5) * 2;
                const y = ((e.clientY - b.top) / b.height - 0.5) * 2;
                card.style.setProperty("--gx", `${(x + 1) * 50}%`);
                card.style.setProperty("--gy", `${(y + 1) * 50}%`);
                gsap.to(card, { rotationY: x * 3.5, rotationX: y * -3.5, duration: 0.55, ease: "power3.out", overwrite: "auto" });
              };
              const leave = () =>
                gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.9, ease: "power3.out", overwrite: "auto" });
              card.addEventListener("pointermove", move);
              card.addEventListener("pointerleave", leave);
              cleanups.push(() => {
                card.removeEventListener("pointermove", move);
                card.removeEventListener("pointerleave", leave);
              });
            });
          }
        });

      let raf = 0;
      const cancelIdle = afterLoadIdle(() => {
        enhance();
        raf = requestAnimationFrame(() => ScrollTrigger.refresh());
      });
      document.fonts.ready.then(() => {
        ScrollTrigger.refresh();
        if (location.hash) requestAnimationFrame(() => scrollToHash(location.hash, true));
      });

      return () => {
        cancelIdle();
        cancelAnimationFrame(raf);
        document.removeEventListener("click", onAnchor);
        cleanups.forEach((c) => c());
        media.revert();
        if (ticker) gsap.ticker.remove(ticker);
        lenis?.destroy();
        html.classList.remove("lenis-on", "motion-ready", "zoom-on");
      };
    },
    { scope: root },
  );

  return (
    <div ref={root} className="site-shell">
      {children}
      {/* Vidro líquido: usado por html.has-liquid .glass-panel (só Chromium) */}
      <svg className="liquid-glass-defs" aria-hidden="true" focusable="false">
        <filter id="liquid-glass" x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.008 0.012" numOctaves="2" seed="7" result="noise" />
          <feGaussianBlur in="noise" stdDeviation="2" result="soft" />
          <feDisplacementMap in="SourceGraphic" in2="soft" scale="34" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
    </div>
  );
}
