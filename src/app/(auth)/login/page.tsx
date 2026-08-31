"use client";

import React, { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Shield, KeyRound, Mail, ArrowRight, Loader2, Sparkles, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("from") || "/";

  const [email, setEmail] = useState("admin@clownbros.com");
  const [password, setPassword] = useState("clownbros2026!");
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

  const handleQuickFill = () => {
    setEmail("admin@clownbros.com");
    setPassword("clownbros2026!");
    toast.info("Superadmin credentials populated");
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Ambient background glow effects */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[550px] bg-gold/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-900/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Grid pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#DCC7A1 1px, transparent 1px)`,
          backgroundSize: "24px 24px",
        }}
      />

      <div className="w-full max-w-md z-10">
        {/* Main Card */}
        <div className="bg-[#FFFFFF] backdrop-blur-xl border border-[#E6DED2] rounded-2xl p-8 sm:p-10 shadow-2xl gold-border-glow relative">
          {/* Top Brand Monogram */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-surface-muted border border-gold/40 flex items-center justify-center font-serif text-2xl font-bold text-[#9B7020] shadow-[0_0_25px_rgba(220,199,161,0.25)] mb-4">
              CB
            </div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-gold/10 border border-gold/30 text-[#9B7020] text-[11px] font-mono uppercase tracking-widest mb-2 font-medium">
              <Sparkles className="w-3 h-3" />
              <span>Studio HQ Control</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1A1816] tracking-tight">
              CLOWNBROS
            </h1>
            <p className="text-xs text-[#5B5B5B] mt-1 font-mono">
              Restricted Studio Management Console
            </p>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="mb-6 p-3 rounded-lg bg-status-danger/15 border border-status-danger/30 text-rose-300 text-xs font-mono flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#5B5B5B] mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@clownbros.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-muted border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-text-muted transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-mono uppercase tracking-wider text-[#5B5B5B]">
                  Access Key / Password
                </label>
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="text-[11px] font-mono text-[#9B7020] hover:text-[#9B7020] transition-colors"
                >
                  Quick Fill Superadmin
                </button>
              </div>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-surface-muted border border-[#E6DED2] text-sm text-[#1A1816] placeholder:text-text-muted transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg bg-[#DCC7A1] text-[#1A1816] hover:bg-[#C8AF7E] text-[#1A1816] font-medium text-sm flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed font-mono uppercase tracking-wider mt-2"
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
          <div className="mt-6 pt-5 border-t border-[#E6DED2] flex items-center justify-between text-[11px] font-mono text-text-muted">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span>JWT + Bcrypt Edge Guard</span>
            </div>
            <span>Neon DB Connected</span>
          </div>
        </div>

        {/* Studio footer watermark */}
        <div className="text-center mt-6 text-xs text-text-muted font-mono tracking-widest uppercase">
          © {new Date().getFullYear()} ClownBros Studio. All Nodes Secure.
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F4] flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-gold" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
