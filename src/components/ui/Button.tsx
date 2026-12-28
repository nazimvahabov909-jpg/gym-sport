import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "light" | "danger";
type Size = "sm" | "md" | "lg";

// Logo colours: red for the main action, indigo for the rest.
const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-display font-bold " +
  "uppercase tracking-[0.02em] transition " +
  "disabled:cursor-not-allowed disabled:opacity-55 active:scale-[0.98] " +
  "whitespace-nowrap";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-signal-600 text-white hover:bg-signal-700",
  secondary: "bg-brand-600 text-white hover:bg-brand-700",
  /** Indigo frame that fills on hover. */
  outline: "border-2 border-brand-600 bg-transparent text-brand-600 hover:bg-brand-600 hover:text-white",
  /** White frame for dark or photographic backgrounds. */
  light: "border-2 border-white bg-transparent text-white hover:bg-white hover:text-brand-600",
  ghost: "text-ink-700 hover:bg-ink-50",
  danger: "bg-white text-signal-700 border border-signal-100 hover:bg-signal-50",
};

const SIZES: Record<Size, string> = {
  sm: "h-10 px-4 text-xs",
  md: "h-12 px-6 text-sm",
  lg: "h-14 px-8 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", extra = "") {
  return `${BASE} ${VARIANTS[variant]} ${SIZES[size]} ${extra}`.trim();
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
