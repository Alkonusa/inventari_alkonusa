import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  Neumorphism Bold — global token classes                            */
/* ------------------------------------------------------------------ */

/* Surface bg = page background so shadows "pop" off the page */
export const neumoSurface =
  "bg-[rgb(var(--color-background))] shadow-[var(--shadow-neumo-light)] border border-transparent";

/* Pressed / active state (input, tombol aktif) */
export const neumoPressed =
  "shadow-[var(--shadow-neumo-inset)]";

/* Card: same surface bg with soft shadow, rounded 20px */
export const neumoCard =
  "rounded-[20px] bg-[rgb(var(--color-background))] shadow-[var(--shadow-neumo-light)] border border-transparent";

/* Control (tombol / input): radius 12px, surface bg, border 1px (a11y), inset shadow when pressed */
export const neumoControl =
  "rounded-[12px] bg-[rgb(var(--color-background))] border border-[rgb(var(--color-border))] shadow-[var(--shadow-neumo-light)]";

/* ------------------------------------------------------------------ */
/*  Button — neumorphism variants                                      */
/* ------------------------------------------------------------------ */

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-ring))] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 active:scale-95",
  {
    variants: {
      variant: {
        default:
          "bg-[rgb(var(--color-background))] border border-[rgb(var(--color-border))] shadow-[var(--shadow-neumo-light)] text-[rgb(var(--color-foreground-main))] hover:shadow-[var(--shadow-neumo-inset)] active:shadow-[var(--shadow-neumo-inset)]",
        accent:
          "bg-[rgb(var(--color-accent))] text-white border border-transparent shadow-[0_8px_16px_rgb(47_75_216/0.35)] hover:shadow-[0_4px_10px_rgb(47_75_216/0.35)] active:shadow-[var(--shadow-neumo-inset)]",
        outline:
          "border border-[rgb(var(--color-border))] bg-[rgb(var(--color-background))] text-[rgb(var(--color-foreground-main))] shadow-[var(--shadow-neumo-light)] hover:shadow-[var(--shadow-neumo-inset)] active:shadow-[var(--shadow-neumo-inset)]",
        ghost:
          "bg-transparent text-[rgb(var(--color-foreground-secondary))] hover:bg-[rgb(var(--color-muted))] hover:shadow-[var(--shadow-neumo-light)] active:shadow-[var(--shadow-neumo-inset)]",
        destructive:
          "bg-[rgb(var(--color-destructive))] text-white border border-transparent shadow-[0_8px_16px_rgb(185_28_28/0.3)] hover:shadow-[0_4px_10px_rgb(185_28_28/0.3)] active:shadow-[var(--shadow-neumo-inset)]",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8 rounded-[10px] px-3 text-xs",
        lg: "h-11 rounded-[14px] px-8",
        icon: "h-10 w-10 rounded-[12px]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
