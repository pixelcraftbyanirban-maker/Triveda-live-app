"use client";

import React, { useEffect, useRef, useState } from "react";
import { Send, Sparkles, Trash2, X } from "lucide-react";
import type { SutraChatMessage } from "@/lib/types";

const QUICK_PROMPTS = [
  "Explain my Vitamin D",
  "Foods for Iron & Vit D",
  "Questions for my doctor",
  "Summarize my reports",
];

interface SutraChatWidgetProps {
  embedded?: boolean;
}

export function SutraChatWidget({ embedded = false }: SutraChatWidgetProps) {
  const [open, setOpen] = useState(embedded);
  const [messages, setMessages] = useState<SutraChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [modeLabel, setModeLabel] = useState("SUTRA AI");
  const listEndRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    let active = true;
    fetch("/api/sutra/chat")
      .then((r) => r.json())
      .then((json) => {
        if (!active) return;
        if (Array.isArray(json?.data)) {
          setMessages(json.data);
        }
        if (json?.meta?.mode === "cloud-ai") {
          setModeLabel("SUTRA AI · Live");
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    seqRef.current += 1;
    const optimisticUser: SutraChatMessage = {
      id: `tmp_${seqRef.current}`,
      role: "user",
      content: trimmed,
      createdAt: "",
    };
    setMessages((prev) => [...prev, optimisticUser]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/sutra/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const json = await res.json();
      if (res.ok && json?.data?.assistantMessage) {
        setMessages((prev) => [
          ...prev.filter((m) => m.id !== optimisticUser.id),
          json.data.userMessage,
          json.data.assistantMessage,
        ]);
      }
    } finally {
      setSending(false);
    }
  }

  async function handleClear() {
    await fetch("/api/sutra/chat", { method: "DELETE" });
    setMessages([]);
  }

  const chatPanel = (
    <div
      className={
        embedded
          ? "flex flex-col h-[calc(100%-12px)] bg-white border border-[#e3e3e0] rounded-[20px] overflow-hidden shadow-[0_4px_16px_rgba(20,41,43,0.06)]"
          : "w-full bg-white rounded-t-[24px] h-[84%] flex flex-col overflow-hidden shadow-[0_-10px_30px_rgba(20,41,43,0.2)]"
      }
    >
      {/* Header */}
      <div className="px-4 py-3 bg-[#e3f3f2] border-b border-[#cfe8e7] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <img
            src="/assets/sutra-avatar.png"
            alt="SUTRA"
            className="w-9 h-9 rounded-full border border-[#0a7779]/30 bg-white"
          />
          <div>
            <p className="font-display text-[15px] font-bold text-[#086567] leading-tight">
              {modeLabel}
            </p>
            <p className="text-[11px] text-[#6b7378]">
              Ask about your reports, food &amp; habits
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {messages.length > 0 ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear conversation"
              className="w-8 h-8 rounded-full hover:bg-white/70 flex items-center justify-center text-[#6b7378] hover:text-[#22282b] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          ) : null}
          {!embedded ? (
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close SUTRA chat"
              className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[#22282b] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Safety bar */}
      <div className="px-4 py-1.5 bg-[#f7f7f5] border-b border-[#efefec] text-[10px] text-[#6b7378] flex items-center gap-1.5 shrink-0">
        <Sparkles className="w-3 h-3 text-[#0a7779] shrink-0" />
        <span>
          Guidance, not diagnosis. SUTRA uses your saved Triveda reports.
        </span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3 phone-scroll bg-[#f7f7f5]/60">
        {messages.length === 0 ? (
          <div className="bg-white border border-[#e3e3e0] rounded-[16px] p-3.5 text-[12px] text-[#22282b] leading-relaxed">
            <p className="font-semibold text-[#086567]">
              Hi, I&apos;m SUTRA — your health-report companion.
            </p>
            <p className="mt-1 text-[#6b7378]">
              Ask me anything about your lab values, everyday foods, reference
              ranges, or questions to take to your doctor.
            </p>
          </div>
        ) : null}

        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-[16px] px-3.5 py-2.5 text-[12.5px] leading-relaxed whitespace-pre-line ${
                m.role === "user"
                  ? "bg-[#0a7779] text-white rounded-br-[4px]"
                  : "bg-white border border-[#e3e3e0] text-[#22282b] rounded-bl-[4px] shadow-[0_2px_8px_rgba(20,41,43,0.04)]"
              }`}
            >
              {renderFormattedText(m.content)}
            </div>
          </div>
        ))}

        {sending ? (
          <div className="flex justify-start">
            <div className="bg-white border border-[#e3e3e0] rounded-[16px] px-3.5 py-2.5 text-[12px] text-[#6b7378]">
              SUTRA is reading your reports…
            </div>
          </div>
        ) : null}
        <div ref={listEndRef} />
      </div>

      {/* Quick prompts */}
      <div className="px-3 py-2 bg-white border-t border-[#efefec] flex gap-1.5 overflow-x-auto shrink-0">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            disabled={sending}
            className="px-2.5 py-1 rounded-full bg-[#e3f3f2] text-[#086567] text-[11px] font-medium whitespace-nowrap hover:bg-[#d3ecea] transition cursor-pointer shrink-0"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="p-3 bg-white border-t border-[#e3e3e0] flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask SUTRA about your reports…"
          aria-label="Ask SUTRA a question"
          className="flex-1 bg-[#f7f7f5] border border-[#e3e3e0] rounded-[12px] px-3.5 h-[42px] text-[13px] text-[#22282b] placeholder:text-[#6b7378] focus:outline-none focus:border-[#0a7779]"
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          aria-label="Send message"
          className="w-[42px] h-[42px] rounded-[12px] bg-[#0a7779] text-white flex items-center justify-center hover:bg-[#086567] disabled:opacity-50 transition cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );

  if (embedded) {
    return chatPanel;
  }

  return (
    <>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask SUTRA AI chatbot"
          className="absolute bottom-[82px] right-4 z-20 inline-flex items-center gap-2 bg-[#0a7779] hover:bg-[#086567] text-white pl-2 pr-3.5 py-2 rounded-full shadow-[0_8px_20px_rgba(10,119,121,0.32)] border border-white/25 transition cursor-pointer"
        >
          <img
            src="/assets/sutra-avatar.png"
            alt=""
            className="w-6 h-6 rounded-full bg-white"
          />
          <span className="text-[12px] font-semibold">Ask SUTRA</span>
        </button>
      ) : (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="SUTRA AI Chatbot"
          className="absolute inset-0 z-30 bg-[#14292b]/45 backdrop-blur-[1px] flex items-end"
        >
          {chatPanel}
        </div>
      )}
    </>
  );
}

function renderFormattedText(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("_") && part.endsWith("_")) {
      return (
        <em key={idx} className="opacity-80">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}
