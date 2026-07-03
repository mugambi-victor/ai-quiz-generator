import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type Color = "primary" | "neutral";
type Variant = "filled" | "outlined" | "soft" | "flat";
type LegacyVariant = "primary" | "secondary" | "light" | "ghost";

const thisVariants: Record<Variant, string> = {
  filled:
    "bg-this text-white hover:bg-this-darker focus:bg-this-darker active:bg-this-darker/90 disabled:bg-this-light dark:disabled:bg-this-darker",
  soft: "text-this-darker bg-this-darker/[.08] hover:bg-this-darker/[.15] focus:bg-this-darker/[.15]",
  outlined:
    "text-this-darker border border-this-darker hover:bg-this-darker/[.05] focus:bg-this-darker/[.05]",
  flat: "text-this-darker hover:bg-this-darker/[.08] focus:bg-this-darker/[.08]",
};

const neutralVariants: Record<Variant, string> = {
  filled:
    "bg-gray-150 text-gray-900 hover:bg-gray-200 focus:bg-gray-200 active:bg-gray-200/80 dark:bg-dark-500 dark:text-dark-50 dark:hover:bg-dark-450",
  soft: "bg-gray-150/30 text-gray-900 hover:bg-gray-200/[.15] dark:bg-dark-500/30 dark:text-dark-50",
  outlined:
    "border border-gray-300 text-gray-900 hover:bg-gray-300/20 dark:border-dark-450 dark:text-dark-50",
  flat: "text-gray-700 hover:bg-gray-300/20 dark:text-dark-200 dark:hover:bg-dark-300/10",
};

const sizeClasses = {
  sm: "px-3 py-1.5 text-xs",
  md: "",
  lg: "px-6 py-3 text-base",
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  color?: Color;
  variant?: Variant | LegacyVariant;
  size?: keyof typeof sizeClasses;
  icon?: LucideIcon;
  unstyled?: boolean;
  children: ReactNode;
}

function resolveVariant(variant: Variant | LegacyVariant): {
  color: Color;
  variant: Variant;
  extra?: string;
} {
  switch (variant) {
    case "secondary":
      return { color: "neutral", variant: "outlined" };
    case "ghost":
      return { color: "neutral", variant: "flat" };
    case "light":
      return {
        color: "neutral",
        variant: "filled",
        extra:
          "!bg-white !text-primary-700 shadow-sm hover:!bg-primary-50 dark:!bg-dark-700 dark:!text-white dark:hover:!bg-dark-600",
      };
    case "primary":
      return { color: "primary", variant: "filled" };
    default:
      return { color: "primary", variant };
  }
}

export function Button({
  color,
  variant = "filled",
  size = "md",
  icon: Icon,
  unstyled = false,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const resolved = resolveVariant(variant);
  const effectiveColor = color ?? resolved.color;
  const effectiveVariant = color ? (variant as Variant) : resolved.variant;
  const colorClass = effectiveColor === "primary" ? "this:primary" : "";
  const variantClass =
    effectiveColor === "primary"
      ? thisVariants[effectiveVariant] ?? thisVariants.filled
      : neutralVariants[effectiveVariant] ?? neutralVariants.filled;

  return (
    <button
      type="button"
      className={
        unstyled
          ? className
          : `btn-base btn ${colorClass} ${variantClass} ${sizeClasses[size]} ${resolved.extra ?? ""} ${Icon ? "gap-2" : ""} ${className}`.trim()
      }
      {...props}
    >
      {Icon && <Icon className="size-4 shrink-0" aria-hidden />}
      {children}
    </button>
  );
}
