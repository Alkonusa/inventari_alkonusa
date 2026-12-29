import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        /* neumo control base */
        "rounded-[12px] bg-[rgb(var(--color-background))] border border-[rgb(var(--color-border))] shadow-[var(--shadow-neumo-light)]",
        "px-3 py-2 text-sm text-[rgb(var(--color-foreground-main))]",
        "transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--color-ring))]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:border-[rgb(var(--color-destructive))] aria-invalid:ring-2 aria-invalid:ring-[rgb(var(--color-destructive))]/20",
        "placeholder-[rgb(var(--color-muted-foreground))]",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";

export { Input };
