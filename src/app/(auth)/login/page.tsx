"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Shield, KeyRound, Mail, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawFrom = searchParams.get("from") || "/";
  // Prevent Open Redirect (CWE-601): only allow relative internal paths
  const redirectTo = rawFrom.startsWith("/") && !rawFrom.startsWith("//") ? rawFrom : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed");
      }

      toast.success("Studio Access Granted", {
        description: `Welcome back, ${data.user?.name || "Commander"}`,
      });

      router.push(redirectTo);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Invalid credentials. Please verify.");
      toast.error("Access Denied", {
        description: err.message || "Invalid security key or email",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2EFE7] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle architectural hairline grid */}
      <div
        className="absolute inset-0 opacity-[0.35] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(23,24,23,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,24,23,0.05) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="w-full max-w-md z-10">
        {/* Main Card */}
        <div className="bg-[#FFFFFF] border border-[#171817]/[0.15] rounded-2xl p-8 sm:p-10 shadow-[0_20px_50px_-15px_rgba(23,24,23,0.12)] relative">
          {/* Top Brand Monogram */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-14 h-14 rounded-full bg-[#171817] flex items-center justify-center p-2.5 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none" className="w-full h-full">
                <circle cx="25" cy="32" r="15" stroke="#F15A3B" strokeWidth="6" />
                <circle cx="39" cy="32" r="15" stroke="#F2EFE7" strokeWidth="6" strokeOpacity="0.9" />
              </svg>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FCEAE2] border border-[#F15A3B]/25 text-[#D13F20] text-[11px] font-mono uppercase tracking-widest mb-3 font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F15A3B]" />
              <span>Studio HQ Control</span>
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171817] tracking-tight uppercase">
              CLOWNBROS
            </h1>
            <p className="text-sm text-[#6B6A65] mt-1 font-serif italic">
              Creative Engineering Studio — Admin Console
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="mb-6 p-3 rounded-xl bg-[#FCEAE2] border border-[#F15A3B]/35 text-[#C83E21] text-xs font-mono flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#F15A3B] shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#6B6A65] mb-1.5 font-semibold">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@clownbros.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F2EFE7]/60 border border-[#171817]/[0.15] text-sm text-[#171817] placeholder:text-[#6B6A65] transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#6B6A65] font-semibold">
                  Access Key
                </label>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-[#6B6A65] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F2EFE7]/60 border border-[#171817]/[0.15] text-sm text-[#171817] placeholder:text-[#6B6A65] transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-studio-primary !py-3 !text-xs uppercase tracking-wider mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Verifying Node...</span>
                </>
              ) : (
                <>
                  <span>Authenticate Session</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Info Box */}
          <div className="mt-6 pt-5 border-t border-[#171817]/[0.13] flex items-center justify-between text-[11px] font-mono text-[#6B6A65]">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-600" />
              <span>JWT + Bcrypt Guard</span>
            </div>
            <span className="text-[#171817] font-medium">Neon DB Connected</span>
          </div>
        </div>

        {/* Studio footer watermark */}
        <div className="text-center mt-6 text-[11px] text-[#6B6A65] font-mono tracking-widest uppercase">
          © {new Date().getFullYear()} ClownBros Studio — All Nodes Secure
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F2EFE7] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-[#F15A3B]" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
