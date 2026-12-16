import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "dark";
  size?: "sm" | "md" | "lg" | "icon";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-[13px] font-medium transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2542D]/40 disabled:pointer-events-none disabled:opacity-50 active:translate-y-0 active:scale-[0.97]",
          variant === "primary" &&
            "bg-[#F2542D] text-white hover:bg-[#E04420] shadow-[0_1px_2px_rgba(242,84,45,0.25)] hover:-translate-y-[1px] hover:shadow-[0_6px_16px_-2px_rgba(242,84,45,0.38)]",
          variant === "secondary" &&
            "bg-white text-[#18181B] border border-[#E7E7E9] hover:bg-[#FAFAFA] hover:border-[#D4D4D8] hover:-translate-y-[1px] hover:shadow-sm",
          variant === "ghost" &&
            "text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F4F5]",
          variant === "dark" &&
            "bg-[#2A2A2A] text-white border border-[#3A3A3C] hover:bg-[#343436] hover:-translate-y-[1px] hover:shadow-md",
          size === "sm" && "h-8 px-3 text-[12px]",
          size === "md" && "h-9 px-3.5",
          size === "lg" && "h-10 px-4 text-[14px]",
          size === "icon" && "h-9 w-9",
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";
