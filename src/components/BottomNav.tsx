"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, FilePlus2, Compass, MessageSquareHeart, Users } from "lucide-react";
import { getStrings } from "@/lib/i18n";
import type { AppLanguage } from "@/lib/types";

interface BottomNavProps {
  language?: AppLanguage;
}

export function BottomNav({ language = "en" }: BottomNavProps) {
  const pathname = usePathname();
  const strings = getStrings(language);

  const items = [
    {
      href: "/",
      label: strings.navHome,
      icon: Home,
      isActive: pathname === "/" || pathname === "/notifications",
    },
    {
      href: "/records",
      label: strings.navRecords,
      icon: FilePlus2,
      isActive: pathname.startsWith("/records"),
    },
    {
      href: "/track",
      label: strings.navTrack,
      icon: Compass,
      isActive: pathname.startsWith("/track"),
    },
    {
      href: "/sutra",
      label: strings.navSutra,
      icon: MessageSquareHeart,
      isActive: pathname.startsWith("/sutra"),
    },
    {
      href: "/profile",
      label: strings.navProfile,
      icon: Users,
      isActive: pathname.startsWith("/profile") || pathname.startsWith("/help"),
    },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="w-full bg-[#eaf6f5]/95 backdrop-blur border-t border-[#d6ebe9] px-2 py-1.5 grid grid-cols-5 gap-1"
    >
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.isActive ? "page" : undefined}
            className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-[14px] min-h-[54px] transition ${
              item.isActive
                ? "bg-white text-[#0a7779] shadow-[0_2px_8px_rgba(10,119,121,0.12)] border border-[#cfe8e7]"
                : "text-[#22282b] hover:bg-white/60"
            }`}
          >
            <Icon
              className={`w-[21px] h-[21px] ${
                item.isActive ? "text-[#0a7779]" : "text-[#22282b]"
              }`}
              strokeWidth={1.85}
            />
            <span
              className={`text-[11px] mt-1 leading-none ${
                item.isActive ? "font-semibold text-[#0a7779]" : "font-medium text-[#22282b]"
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
