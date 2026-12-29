"use client";

import React from "react";

interface BrandButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "soft" | "ghost";
  size?: "sm" | "md";
  loading?: boolean;
  fullWidth?: boolean;
}

export function BrandButton({
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  className = "",
  disabled,
  children,
  ...rest
}: BrandButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 font-semibold rounded-[12px] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0a7779] disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer select-none";

  const sizeClass =
    size === "sm" ? "h-[36px] px-4 text-[12px]" : "h-[44px] px-5 text-[14px]";

  const variantClass = {
    primary:
      "bg-[#0a7779] text-white border border-[#0a7779] hover:bg-[#086567] active:scale-[0.99]",
    outline:
      "bg-white text-[#0a7779] border border-[#0a7779] hover:bg-[#e3f3f2]/60",
    soft: "bg-[#e3f3f2] text-[#086567] border border-[#cfe8e7] hover:bg-[#d3ecea]",
    ghost:
      "bg-transparent text-[#6b7378] border border-transparent hover:bg-[#efefec]",
  }[variant];

  return (
    <button
      disabled={disabled || loading}
      className={`${base} ${sizeClass} ${variantClass} ${
        fullWidth ? "w-full" : ""
      } ${className}`}
      {...rest}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
        />
      ) : null}
      {children}
    </button>
  );
}
