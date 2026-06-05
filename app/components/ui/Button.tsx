import type { ButtonHTMLAttributes } from "react";

import { normalizeBrandColor } from "@/lib/brandTheme";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  brandColor?: string;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger";
};

const variantClasses = {
  primary: "text-white hover:opacity-90",
  secondary: "border border-slate-300 bg-white/80 text-slate-950 hover:border-slate-500",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

export function Button({
  "aria-busy": ariaBusy,
  brandColor,
  className = "",
  disabled,
  loading = false,
  style,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  const themedStyle =
    variant === "primary"
      ? { backgroundColor: normalizeBrandColor(brandColor), ...style }
      : style;

  return (
    <button
      className={`rounded-full px-5 py-3 font-bold transition disabled:cursor-not-allowed disabled:opacity-60 ${variantClasses[variant]} ${className}`}
      disabled={disabled || loading}
      style={themedStyle}
      type={type}
      {...props}
      aria-busy={loading || ariaBusy}
    />
  );
}
