import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 cursor-pointer active:scale-[0.97]",
  {
    variants: {
      variant: {
        primary:
          "btn-primary-glass text-primary-foreground hover:brightness-[1.06]",
        secondary:
          "glass-bar rounded-full text-secondary-foreground hover:bg-white/75 dark:hover:bg-white/[0.12]",
        outline:
          "border border-[var(--input)] bg-[var(--glass-weak)] text-foreground backdrop-blur-xl hover:bg-[var(--glass-strong)]",
        ghost:
          "text-foreground hover:bg-white/55 dark:hover:bg-white/[0.08]",
        destructive:
          "btn-destructive-glass text-destructive-foreground hover:brightness-[1.06]",
      },
      size: {
        sm: "h-8 px-3.5 text-xs",
        md: "h-9 px-4 text-[13px]",
        lg: "h-10 px-5 text-sm",
        icon: "h-9 w-9 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
}

/** Accessible pill button with tinted-glass variants and optional loading spinner. */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, isLoading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
