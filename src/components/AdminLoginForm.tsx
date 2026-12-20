"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, Eye, EyeOff, Loader2, User, Lock } from "lucide-react";
import { Interactive3DCanvas } from "./Interactive3DCanvas";
import { Tilt3D } from "./Tilt3D";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!username.trim() || !password) {
      setError("Administrator credentials are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid administrator credentials.");
        setLoading(false);
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <main className="min-h-dvh flex items-center justify-center px-5 py-10 bg-[#070914] text-white relative overflow-hidden">
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-24 w-[440px] h-[440px] rounded-full bg-emerald-500/25 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 -right-24 w-[440px] h-[440px] rounded-full bg-cyan-500/25 blur-[120px] animate-aurora-alt" />
        <div className="absolute inset-0 cosmic-grid opacity-60" />
      </div>

      <Interactive3DCanvas tint="emerald" />

      <div className="relative z-10 w-full max-w-[400px]">
        <div
          aria-hidden="true"
          className="absolute -inset-4 rounded-[34px] bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 blur-3xl opacity-30 pointer-events-none"
        />
        <Tilt3D maxTilt={6} glare={false}>
          <div className="relative rounded-[26px] p-[1.5px] bg-gradient-to-br from-emerald-400/70 via-cyan-400/45 to-indigo-400/50 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)]">
            <div className="rounded-[25px] bg-[#0B1120]/94 backdrop-blur-2xl p-6 sm:p-8">
              <div className="flex flex-col items-center text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-[#051314] flex items-center justify-center shadow-[0_12px_30px_-6px_rgba(16,185,129,0.65)]">
                  <Shield className="w-6 h-6" />
                </div>
                <h1 className="mt-4 text-[22px] font-bold tracking-[-0.02em] text-white">
                  Administrator Access
                </h1>
                <p className="mt-1 text-[13px] text-slate-300">
                  Restricted portal · Authorized admins only.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {error && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3.5 py-2.5 text-[13px] text-rose-200"
                  >
                    {error}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-username"
                      type="text"
                      autoComplete="username"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full h-12 pl-10 pr-4 rounded-xl bg-white/[0.06] border border-white/12 text-[16px] sm:text-[15px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/35 focus:border-emerald-400/60 transition"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="admin-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full h-12 pl-10 pr-12 rounded-xl bg-white/[0.06] border border-white/12 text-[16px] sm:text-[15px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400/35 focus:border-emerald-400/60 transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 mt-2 rounded-xl bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 hover:brightness-110 text-[#051314] text-[15px] font-bold inline-flex items-center justify-center gap-2 shadow-[0_12px_32px_-8px_rgba(16,185,129,0.6)] transition disabled:opacity-65 cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loading ? "Verifying…" : "Sign in"}
                </button>
              </form>
            </div>
          </div>
        </Tilt3D>
      </div>
    </main>
  );
}
