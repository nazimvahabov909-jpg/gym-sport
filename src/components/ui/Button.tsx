import type { ComponentProps } from "react";
import { Link } from "@/i18n/navigation";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "light" | "danger";
type Size = "sm" | "md" | "lg";

// Core's buttons: square corners, upper-case Montserrat, a little tracking.
const BASE =
  "inline-flex items-center justify-center gap-2 rounded-none font-display font-semibold " +
  "uppercase tracking-[0.06em] transition " +
  "disabled:cursor-not-allowed disabled:opacity-55 active:scale-[0.98] " +
  "whitespace-nowrap";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand-600 text-white hover:bg-brand-700",
  secondary: "bg-navy-800 text-white hover:bg-navy-900",
  /** Core's signature: cyan 2px frame, dark label, fills on hover. */
  outline: "border-2 border-brand-600 bg-transparent text-ink-900 hover:bg-brand-600 hover:text-white",
  /** White frame for dark or photographic backgrounds. */
  light: "border-2 border-white bg-transparent text-white hover:bg-white hover:text-ocean-900",
  ghost: "text-ink-700 hover:bg-ink-50",
  danger: "bg-white text-brand-700 border border-brand-200 hover:bg-brand-50",
};

const SIZES: Record<Size, string> = {
  sm: "h-10 px-4 text-xs",
  md: "h-12 px-6 text-[13px]",
  lg: "h-14 px-8 text-sm",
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
