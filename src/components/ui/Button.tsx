"use client";

import { ArrowUpRight } from "lucide-react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, FocusEvent, MouseEvent, ReactNode } from "react";

import { useMagnetic } from "@/hooks/useMagnetic";
import { useShine } from "@/hooks/useShine";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "quiet";

const variants: Record<Variant, string> = {
  primary: "button-primary",
  secondary: "button-secondary",
  quiet: "button-quiet",
};

type ShineEvents<E extends HTMLElement> = {
  onMouseEnter?: (event: MouseEvent<E>) => void;
  onMouseLeave?: (event: MouseEvent<E>) => void;
  onFocus?: (event: FocusEvent<E>) => void;
  onBlur?: (event: FocusEvent<E>) => void;
};

/** Brilho giratório na borda, só nos botões principais (CTA). */
function useCtaShine<E extends HTMLElement>(enabled: boolean, props: ShineEvents<E>) {
  const { gradientRef, handlers } = useShine<HTMLSpanElement>();

  const events: Required<ShineEvents<E>> = {
    onMouseEnter: (event) => {
      props.onMouseEnter?.(event);
      if (enabled) handlers.onMouseEnter();
    },
    onMouseLeave: (event) => {
      props.onMouseLeave?.(event);
      if (enabled) handlers.onMouseLeave();
    },
    onFocus: (event) => {
      props.onFocus?.(event);
      if (enabled) handlers.onFocus();
    },
    onBlur: (event) => {
      props.onBlur?.(event);
      if (enabled) handlers.onBlur();
    },
  };

  const shine = enabled ? <span ref={gradientRef} className="button-shine" aria-hidden="true" /> : null;

  return { events, shine };
}

type ButtonLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  variant?: Variant;
  showArrow?: boolean;
};

export function ButtonLink({
  children,
  className,
  variant = "primary",
  showArrow = false,
  ...props
}: ButtonLinkProps) {
  const ref = useMagnetic<HTMLAnchorElement>();
  const { events, shine } = useCtaShine<HTMLAnchorElement>(variant === "primary", props);

  return (
    <a ref={ref} className={cn("button-base", variants[variant], className)} {...props} {...events}>
      {shine}
      <span>{children}</span>
      {showArrow ? (
        <span className="button-arrow" aria-hidden="true">
          <ArrowUpRight size={15} strokeWidth={1.7} />
        </span>
      ) : null}
    </a>
  );
}

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
};

export function Button({ children, className, variant = "primary", ...props }: ButtonProps) {
  const ref = useMagnetic<HTMLButtonElement>();
  const { events, shine } = useCtaShine<HTMLButtonElement>(variant === "primary", props);

  return (
    <button ref={ref} className={cn("button-base", variants[variant], className)} {...props} {...events}>
      {shine}
      <span>{children}</span>
    </button>
  );
}
