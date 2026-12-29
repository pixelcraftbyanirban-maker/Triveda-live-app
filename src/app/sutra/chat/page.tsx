"use client";

import React from "react";
import { PhoneShell } from "@/components/PhoneShell";
import { AppHeader } from "@/components/AppHeader";
import { BottomNav } from "@/components/BottomNav";
import { SutraChatWidget } from "@/components/SutraChatWidget";

export default function SutraChatPage() {
  return (
    <PhoneShell bottomNav={<BottomNav />}>
      <AppHeader backHref="/sutra" backLabel="SUTRA" showGreeting={false} />
      <div className="px-4 pb-4 h-[calc(100%-86px)]">
        <SutraChatWidget embedded />
      </div>
    </PhoneShell>
  );
}
