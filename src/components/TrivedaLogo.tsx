import React from "react";

interface TrivedaLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

const SIZE_MAP = {
  sm: "w-[64px] h-[72px]",
  md: "w-[96px] h-[108px]",
  lg: "w-[145px] h-[164px]",
  xl: "w-[228px] h-[258px]",
};

export function TrivedaLogo({ size = "sm", className = "" }: TrivedaLogoProps) {
  return (
    <div
      className={`relative overflow-hidden shrink-0 select-none ${SIZE_MAP[size]} ${className}`}
      aria-label="Triveda"
    >
      <img
        src="/assets/triveda-logo.png"
        alt="Triveda"
        className="absolute h-[211.57%] left-[-96.36%] max-w-none top-[-58.68%] w-[287.1%] pointer-events-none"
      />
    </div>
  );
}
