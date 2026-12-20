"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  Loader2,
  User,
  Lock,
  Sparkles,
  Check,
  ShieldCheck,
  BookOpen,
  Flame,
  ArrowLeft,
} from "lucide-react";
import { LogoMark } from "./Logo";
import { Interactive3DCanvas } from "./Interactive3DCanvas";
import { Tilt3D } from "./Tilt3D";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isSignup = mode === "signup";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedUser = username.trim();
    if (isSignup) {
      if (trimmedUser.length < 3) {
        setError("Username must be at least 3 characters.");
        return;
      }
      if (!/^[a-zA-Z0-9._-]+$/.test(trimmedUser)) {
        setError("Use only letters, numbers, dots, underscores, or hyphens.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    } else if (!trimmedUser || !password) {
      setError("Enter both username and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(isSignup ? "/api/auth/signup" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: trimmedUser, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Unable to continue. Please try again.");
        setLoading(false);
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please check your connection and try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#070914] text-white flex flex-col relative overflow-x-hidden">
      {/* Animated Aurora Background */}
      <div aria-hidden="true" className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-36 -left-32 w-[460px] h-[460px] rounded-full bg-indigo-600/35 blur-[120px] animate-aurora" />
        <div className="absolute bottom-0 -right-32 w-[460px] h-[460px] rounded-full bg-fuchsia-600/28 blur-[125px] animate-aurora-alt" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-cyan-500/18 blur-[130px]" />
        <div className="absolute inset-0 cosmic-grid opacity-65" />
      </div>

      <Interactive3DCanvas tint={isSignup ? "cyan" : "indigo"} />

      {/* Minimal Top Bar */}
      <header className="relative z-20 px-4 sm:px-6 pt-4 safe-top">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5 group">
            <LogoMark className="w-7 h-7" />
            <span className="text-[16px] font-semibold tracking-[-0.02em] text-white">
              Folio
            </span>
          </Link>
          <Link
            href="/"
            className="h-9 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Desktop 3D Visual Showcase Column */}
          <div className="hidden lg:flex lg:col-span-6 flex-col items-center">
            <div className="w-full max-w-md space-y-6">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.07] border border-white/12 text-xs font-medium text-indigo-200">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                  {isSignup ? "Start in under 10 seconds" : "Welcome back to your studio"}
                </span>
                <h2 className="text-[38px] font-bold leading-[1.08] tracking-[-0.03em]">
                  Your thoughts,{" "}
                  <span className="bg-gradient-to-r from-indigo-300 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                    always ready.
                  </span>
                </h2>
                <p className="text-[14.5px] leading-relaxed text-slate-300">
                  {isSignup
                    ? "No email verification, no phone number, no ads. Just choose a username and password and open your first diary."
                    : "Pick up right where you left off across phone and desktop with persistent encrypted sessions."}
                </p>
              </div>

              {/* Interactive 3D Floating Mini Notebook */}
              <Tilt3D maxTilt={14} initialRotateX={7} initialRotateY={10}>
                <div className="relative preserve-3d rounded-3xl p-[1.5px] bg-gradient-to-br from-indigo-400/65 via-fuchsia-400/40 to-cyan-300/60 shadow-[0_28px_80px_-20px_rgba(99,102,241,0.55)]">
                  <div className="rounded-[23px] bg-[#0F1327]/95 backdrop-blur-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 text-indigo-200 font-medium">
                        <BookOpen className="w-3.5 h-3.5 text-cyan-300" />
                        Personal Diary
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                        <Check className="w-3.5 h-3.5" />
                        Saved
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-base font-semibold text-white">
                        Sunday evening reflection
                      </div>
                      <p className="text-xs leading-relaxed text-slate-300">
                        Wrote down three quiet wins today and mapped out the week ahead. Everything feels clearer on paper.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px]">
                      <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/20">
                        #journal
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/20">
                        😌 Calm
                      </span>
                    </div>
                  </div>

                  {/* Floating 3D Badges */}
                  <div
                    style={{ transform: "translateZ(48px)" }}
                    className="absolute -top-4 -right-4 animate-float-slow px-3 py-1.5 rounded-2xl bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-xl"
                  >
                    <Flame className="w-3.5 h-3.5 fill-white" />
                    Daily streak
                  </div>
                  <div
                    style={{ transform: "translateZ(44px)" }}
                    className="absolute -bottom-4 left-5 px-3 py-1.5 rounded-xl bg-[#0F172A]/95 border border-emerald-400/30 text-emerald-300 text-[11px] font-medium inline-flex items-center gap-1.5 shadow-xl"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    HttpOnly encrypted session
                  </div>
                </div>
              </Tilt3D>
            </div>
          </div>

          {/* 3D Interactive Auth Card */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[420px] relative">
              {/* Soft card halo */}
              <div
                aria-hidden="true"
                className={`absolute -inset-4 rounded-[36px] blur-3xl opacity-40 pointer-events-none ${
                  isSignup
                    ? "bg-gradient-to-br from-cyan-500 via-indigo-500 to-fuchsia-500"
                    : "bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500"
                }`}
              />

              <Tilt3D maxTilt={5} glare={false}>
                <div className="relative rounded-[28px] p-[1.5px] bg-gradient-to-br from-indigo-400/70 via-fuchsia-400/45 to-cyan-300/60 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)]">
                  <div className="rounded-[27px] bg-[#0D1126]/92 backdrop-blur-2xl p-6 sm:p-8">
                    {/* Mode Switcher Pills */}
                    <div className="grid grid-cols-2 p-1 rounded-2xl bg-white/[0.06] border border-white/10 mb-6">
                      <Link
                        href="/login"
                        className={`h-9 rounded-xl text-[13px] font-semibold flex items-center justify-center transition ${
                          !isSignup
                            ? "bg-gradient-to-r from-indigo-500 to-violet-500 text-white shadow-md"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        Sign in
                      </Link>
                      <Link
                        href="/signup"
                        className={`h-9 rounded-xl text-[13px] font-semibold flex items-center justify-center transition ${
                          isSignup
                            ? "bg-gradient-to-r from-cyan-500 to-indigo-500 text-white shadow-md"
                            : "text-slate-300 hover:text-white"
                        }`}
                      >
                        Create account
                      </Link>
                    </div>

                    <div className="text-center mb-6">
                      <h1 className="text-[24px] font-bold tracking-[-0.025em] text-white">
                        {isSignup ? "Create your Folio" : "Welcome back"}
                      </h1>
                      <p className="mt-1 text-[13.5px] text-slate-300">
                        {isSignup
                          ? "Pick a username and password to start writing."
                          : "Sign in to access your notes and diaries."}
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
                          htmlFor="username"
                          className="block text-xs font-medium text-slate-300 mb-1.5"
                        >
                          Username
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="username"
                            name="username"
                            type="text"
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck={false}
                            required
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="e.g. alex"
                            className="w-full h-12 pl-10 pr-4 rounded-xl bg-white/[0.06] border border-white/12 text-[16px] sm:text-[15px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/35 focus:border-indigo-400/60 transition"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="password"
                          className="block text-xs font-medium text-slate-300 mb-1.5"
                        >
                          Password
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete={isSignup ? "new-password" : "current-password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder={
                              isSignup ? "At least 6 characters" : "Enter your password"
                            }
                            className="w-full h-12 pl-10 pr-12 rounded-xl bg-white/[0.06] border border-white/12 text-[16px] sm:text-[15px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-400/35 focus:border-indigo-400/60 transition"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((s) => !s)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                          >
                            {showPassword ? (
                              <EyeOff className="w-4 h-4" />
                            ) : (
                              <Eye className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {isSignup && (
                        <div>
                          <label
                            htmlFor="confirm-password"
                            className="block text-xs font-medium text-slate-300 mb-1.5"
                          >
                            Confirm password
                          </label>
                          <div className="relative">
                            <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="confirm-password"
                              name="confirmPassword"
                              type={showPassword ? "text" : "password"}
                              autoComplete="new-password"
                              required
                              value={confirmPassword}
                              onChange={(e) => setConfirmPassword(e.target.value)}
                              placeholder="Re-enter your password"
                              className={`w-full h-12 pl-10 pr-12 rounded-xl bg-white/[0.06] border text-[16px] sm:text-[15px] text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 transition ${
                                confirmPassword && confirmPassword !== password
                                  ? "border-rose-400/60 focus:ring-rose-400/30 focus:border-rose-400"
                                  : "border-white/12 focus:ring-indigo-400/35 focus:border-indigo-400/60"
                              }`}
                            />
                            {confirmPassword && confirmPassword === password && (
                              <Check className="w-4 h-4 text-emerald-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            )}
                          </div>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading}
                        className={`w-full h-12 mt-2 rounded-xl text-white text-[15px] font-semibold inline-flex items-center justify-center gap-2 transition disabled:opacity-65 cursor-pointer hover:brightness-110 ${
                          isSignup
                            ? "bg-gradient-to-r from-cyan-500 via-indigo-500 to-fuchsia-500 shadow-[0_12px_32px_-8px_rgba(56,189,248,0.65)]"
                            : "bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 shadow-[0_12px_32px_-8px_rgba(129,140,248,0.7)]"
                        }`}
                      >
                        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                        {isSignup
                          ? loading
                            ? "Creating account…"
                            : "Create account"
                          : loading
                          ? "Signing in…"
                          : "Sign in"}
                      </button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-white/10 text-center text-[13px] text-slate-400">
                      {isSignup ? (
                        <>
                          Already have an account?{" "}
                          <Link
                            href="/login"
                            className="text-indigo-300 font-semibold hover:text-white hover:underline"
                          >
                            Sign in
                          </Link>
                        </>
                      ) : (
                        <>
                          New to Folio?{" "}
                          <Link
                            href="/signup"
                            className="text-cyan-300 font-semibold hover:text-white hover:underline"
                          >
                            Create an account
                          </Link>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Tilt3D>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
