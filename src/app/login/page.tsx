"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Phone, Mail, Info, CheckCircle2 } from "lucide-react";
import { PhoneShell } from "@/components/PhoneShell";
import { TrivedaLogo } from "@/components/TrivedaLogo";
import { BrandButton } from "@/components/BrandButton";

export default function LoginPage() {
  const router = useRouter();
  const [method, setMethod] = useState<"phone" | "email">("phone");
  const [identifier, setIdentifier] = useState("+91 98301 44210");
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [otpCode, setOtpCode] = useState("");
  const [demoHint, setDemoHint] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function switchMethod(next: "phone" | "email") {
    setMethod(next);
    setSessionToken(null);
    setOtpCode("");
    setError(null);
    setIdentifier(
      next === "phone" ? "+91 98301 44210" : "kalpana.sarkar@gmail.com"
    );
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!identifier.trim()) {
      setError(
        method === "phone"
          ? "Please enter your mobile number."
          : "Please enter your email address."
      );
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ method, identifier: identifier.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Unable to send verification code.");
        return;
      }
      setSessionToken(json.data.sessionToken);
      setDemoHint(json.data.demoOtpHint);
      setOtpCode(json.data.demoOtpHint || "123456");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!sessionToken) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionToken, otpCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json?.error?.message || "Invalid verification code.");
        return;
      }
      router.push("/");
    } finally {
      setLoading(false);
    }
  }

  return (
    <PhoneShell>
      <div className="min-h-[820px] flex flex-col justify-between px-5 pt-10 pb-8">
        <div>
          <div className="flex justify-center mb-6">
            <TrivedaLogo size="md" />
          </div>

          <p className="text-[11px] font-bold tracking-[0.06em] text-[#086567] uppercase">
            YOUR HEALTH SPACE
          </p>
          <h1 className="text-[26px] font-bold text-[#22282b] leading-tight mt-1">
            Access your account
          </h1>
          <p className="text-[14px] text-[#6b7378] mt-1">
            Use your mobile number or email to continue.
          </p>

          {/* Method switcher */}
          <div className="grid grid-cols-2 gap-3 mt-5">
            <button
              type="button"
              onClick={() => switchMethod("phone")}
              className={`h-[44px] rounded-[12px] text-[13px] font-semibold border transition cursor-pointer ${
                method === "phone"
                  ? "bg-[#0a7779] text-white border-[#0a7779]"
                  : "bg-white text-[#086567] border-[#0a7779] hover:bg-[#e3f3f2]/50"
              }`}
            >
              Mobile number
            </button>
            <button
              type="button"
              onClick={() => switchMethod("email")}
              className={`h-[44px] rounded-[12px] text-[13px] font-semibold border transition cursor-pointer ${
                method === "email"
                  ? "bg-[#0a7779] text-white border-[#0a7779]"
                  : "bg-white text-[#086567] border-[#0a7779] hover:bg-[#e3f3f2]/50"
              }`}
            >
              Email address
            </button>
          </div>

          {!sessionToken ? (
            <form onSubmit={handleRequestOtp} className="mt-5">
              <label
                htmlFor="auth-identifier"
                className="block text-[13px] font-semibold text-[#22282b] mb-2"
              >
                {method === "phone" ? "Mobile number" : "Email address"}
              </label>

              <div className="relative flex items-center bg-white border border-[#0a7779] rounded-[12px] px-3.5 h-[48px] focus-within:ring-2 focus-within:ring-[#0a7779]/25">
                {method === "phone" ? (
                  <Phone className="w-4 h-4 text-[#0a7779] mr-2.5 shrink-0" />
                ) : (
                  <Mail className="w-4 h-4 text-[#0a7779] mr-2.5 shrink-0" />
                )}
                <input
                  id="auth-identifier"
                  type={method === "phone" ? "tel" : "email"}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    method === "phone"
                      ? "Enter mobile number"
                      : "Enter your email"
                  }
                  className="w-full bg-transparent text-[14px] text-[#22282b] placeholder:text-[#6b7378] focus:outline-none"
                />
              </div>

              <p className="text-[12px] text-[#6b7378] mt-2">
                {method === "phone"
                  ? "We'll send a one-time code to verify your number."
                  : "We'll send a one-time code to verify your email."}
              </p>

              {error ? (
                <p role="alert" className="mt-2 text-[12px] text-[#b44b1e] font-medium">
                  {error}
                </p>
              ) : null}

              <div className="mt-5">
                <BrandButton type="submit" fullWidth loading={loading}>
                  Continue
                </BrandButton>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="mt-5">
              <div className="bg-[#e3f3f2] border border-[#0a7779]/30 rounded-[12px] p-3 mb-4 flex items-start gap-2 text-[12px] text-[#086567]">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">
                    One-time code sent to {identifier}
                  </p>
                  {demoHint ? (
                    <p className="mt-0.5">
                      Demo verification code: <strong>{demoHint}</strong>
                    </p>
                  ) : null}
                </div>
              </div>

              <label
                htmlFor="otp-code"
                className="block text-[13px] font-semibold text-[#22282b] mb-2"
              >
                Enter 6-digit code
              </label>
              <input
                id="otp-code"
                type="text"
                inputMode="numeric"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full bg-white border border-[#0a7779] rounded-[12px] px-4 h-[48px] text-[16px] tracking-[0.25em] font-semibold text-[#22282b] focus:outline-none focus:ring-2 focus:ring-[#0a7779]/25"
              />

              {error ? (
                <p role="alert" className="mt-2 text-[12px] text-[#b44b1e] font-medium">
                  {error}
                </p>
              ) : null}

              <div className="mt-4 flex gap-2">
                <BrandButton
                  type="button"
                  variant="outline"
                  onClick={() => setSessionToken(null)}
                  className="flex-1"
                >
                  Change
                </BrandButton>
                <BrandButton
                  type="submit"
                  loading={loading}
                  className="flex-[2]"
                >
                  Verify &amp; Continue
                </BrandButton>
              </div>
            </form>
          )}

          {/* OR divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-[#e3e3e0]" />
            <span className="text-[11px] font-semibold text-[#6b7378]">OR</span>
            <div className="flex-1 h-px bg-[#e3e3e0]" />
          </div>

          <div className="flex justify-center">
            <BrandButton
              variant="outline"
              onClick={() =>
                switchMethod(method === "phone" ? "email" : "phone")
              }
              className="w-[82%]"
            >
              {method === "phone"
                ? "Continue with email"
                : "Continue with phone"}
            </BrandButton>
          </div>
        </div>

        <div className="mt-6">
          <div className="bg-[#efefec] rounded-[12px] px-3.5 py-3 flex items-center gap-2 text-[12px] text-[#6b7378]">
            <Info className="w-4 h-4 text-[#0a7779] shrink-0" />
            <span>Your health records stay private. You control access.</span>
          </div>
          <p className="text-[11px] text-[#6b7378] text-center mt-3">
            By continuing, you agree to our Terms and Privacy Policy.
          </p>
        </div>
      </div>
    </PhoneShell>
  );
}
