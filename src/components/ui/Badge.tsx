import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "gold" | "orange" | "cobalt" | "ink" | "success" | "warning" | "danger" | "info" | "outline";
  size?: "sm" | "md";
}

export function Badge({
  children,
  variant = "default",
  size = "sm",
  className,
  ...props
}: BadgeProps) {
  const variantStyles = {
    default: "bg-[#EAE9E4] text-[#171817] border border-[#171817]/[0.13]",
    gold: "bg-[#F15A3B]/10 text-[#C83E21] border border-[#F15A3B]/30 font-semibold",
    orange: "bg-[#F15A3B]/10 text-[#C83E21] border border-[#F15A3B]/30 font-semibold",
    cobalt: "bg-[#3154D9]/10 text-[#2643B3] border border-[#3154D9]/30 font-semibold",
    ink: "bg-[#171817] text-[#F2EFE7] border border-[#171817] font-semibold",
    success: "bg-emerald-500/10 text-emerald-800 border border-emerald-500/30 font-semibold",
    warning: "bg-amber-500/10 text-amber-800 border border-amber-500/30 font-semibold",
    danger: "bg-rose-500/10 text-rose-800 border border-rose-500/30 font-semibold",
    info: "bg-[#3154D9]/10 text-[#2643B3] border border-[#3154D9]/30 font-semibold",
    outline: "bg-[#FFFFFF] text-[#6B6A65] border border-[#171817]/[0.15]",
  };

  const sizeStyles = {
    sm: "text-[11px] px-2.5 py-0.5 font-medium tracking-wide",
    md: "text-xs px-3 py-1 font-medium tracking-wide",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-mono uppercase transition-colors",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
