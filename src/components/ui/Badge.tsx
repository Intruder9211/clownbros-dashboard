import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "gold" | "success" | "warning" | "danger" | "info" | "outline";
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
    default: "bg-[#F3EEE5] text-[#222222] border border-[#E6DED2]",
    gold: "bg-[#D49B34]/15 text-[#9B7020] border border-[#D49B34]/35 font-bold",
    success: "bg-[#4A8F63]/15 text-[#2D6A44] border border-[#4A8F63]/35 font-semibold",
    warning: "bg-[#D49B34]/15 text-[#9B7020] border border-[#D49B34]/35 font-semibold",
    danger: "bg-[#C75B56]/15 text-[#9C3833] border border-[#C75B56]/35 font-semibold",
    info: "bg-[#5B8FC7]/15 text-[#2C629C] border border-[#5B8FC7]/35 font-semibold",
    outline: "bg-[#FFFFFF] text-[#5B5B5B] border border-[#E6DED2]",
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
