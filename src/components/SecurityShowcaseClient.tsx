"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  Users,
  KeyRound,
  FileCode2,
  Eye,
  ArrowRight,
} from "lucide-react";
import { Tilt3D } from "./Tilt3D";

const LAYERS = [
  {
    id: "hash",
    title: "Bcrypt Password Hashing",
    summary: "Passwords are never stored or logged in plaintext — salted bcrypt (cost 12).",
    icon: KeyRound,
    color: "from-emerald-400 to-teal-500",
  },
  {
    id: "sessions",
    title: "HTTP-Only Hashed Sessions",
    summary: "Cookies are HttpOnly & SameSite=Lax; only SHA-256 hashes sit in PostgreSQL.",
    icon: Lock,
    color: "from-cyan-400 to-sky-500",
  },
  {
    id: "isolation",
    title: "Strict User Isolation",
    summary: "Every note, diary, snapshot, and attachment checks ownership on the server (IDOR-safe).",
    icon: Users,
    color: "from-indigo-400 to-violet-500",
  },
  {
    id: "web",
    title: "XSS, CSRF & CSP Hardening",
    summary: "Allowlist sanitize-html, Origin/Referer/Sec-Fetch-Site CSRF guards, CSP & rate limits.",
    icon: FileCode2,
    color: "from-fuchsia-400 to-pink-500",
  },
  {
    id: "audit",
    title: "Transparent Admin Policy",
    summary: "Authorized administrators can inspect content for safety & support, with full audit logging.",
    icon: Eye,
    color: "from-amber-400 to-orange-500",
  },
];

export function SecurityShowcaseClient() {
  const [activeId, setActiveId] = useState(LAYERS[0].id);
  const active = LAYERS.find((l) => l.id === activeId) ?? LAYERS[0];
  const ActiveIcon = active.icon;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-20 space-y-14">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          Security Architecture &amp; Honest Privacy
        </span>
        <h1 className="text-[34px] sm:text-[48px] font-bold tracking-[-0.03em] leading-[1.08]">
          Protected by design.{" "}
          <span className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-indigo-300 bg-clip-text text-transparent">
            Honest by policy.
          </span>
        </h1>
        <p className="text-[15px] sm:text-[17px] text-slate-300">
          Explore the five security layers protecting every account — plus how Folio handles privacy transparently.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Interactive Layer List */}
        <div className="lg:col-span-6 space-y-2.5">
          {LAYERS.map((layer) => {
            const Icon = layer.icon;
            const selected = layer.id === activeId;
            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => setActiveId(layer.id)}
                className={`w-full text-left p-4 rounded-2xl border flex items-start gap-3.5 transition cursor-pointer ${
                  selected
                    ? "bg-white/12 border-emerald-400/45 shadow-[0_12px_36px_-14px_rgba(16,185,129,0.5)]"
                    : "bg-[#0D1124]/80 border-white/10 hover:border-white/20 hover:bg-white/6"
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${layer.color} text-[#061113] flex items-center justify-center shrink-0 shadow-md`}
                >
                  <Icon className="w-5 h-5" />
                </span>
                <div>
                  <h2 className="text-[15px] font-semibold text-white">{layer.title}</h2>
                  <p className="mt-0.5 text-[13px] text-slate-300 leading-relaxed">
                    {layer.summary}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right 3D Floating Shield Core */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="relative w-full max-w-md">
            <div
              aria-hidden="true"
              className="absolute inset-6 rounded-full bg-gradient-to-tr from-emerald-500/35 via-cyan-500/25 to-indigo-500/30 blur-3xl pointer-events-none"
            />
            <Tilt3D maxTilt={14} initialRotateX={6} initialRotateY={-8}>
              <div className="relative preserve-3d rounded-3xl p-[1.5px] bg-gradient-to-br from-emerald-400/70 via-cyan-400/40 to-indigo-400/60 shadow-2xl">
                <div className="relative preserve-3d rounded-[23px] bg-[#0B1222]/95 p-8 sm:p-10 text-center space-y-5">
                  <div
                    style={{ transform: "translateZ(50px)" }}
                    className={`w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br ${active.color} text-[#051214] flex items-center justify-center shadow-[0_20px_50px_-10px_rgba(52,211,153,0.65)]`}
                  >
                    <ActiveIcon className="w-10 h-10" />
                  </div>
                  <div style={{ transform: "translateZ(30px)" }} className="space-y-2">
                    <div className="text-[11px] uppercase tracking-widest font-semibold text-emerald-300">
                      Active Protection Layer
                    </div>
                    <h3 className="text-2xl font-bold text-white">{active.title}</h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {active.summary}
                    </p>
                  </div>
                  <div
                    style={{ transform: "translateZ(20px)" }}
                    className="pt-3 border-t border-white/10 text-xs text-slate-400"
                  >
                    Supabase PostgreSQL RLS · Separate Admin Auth · Full Audit Logs
                  </div>
                </div>
              </div>
            </Tilt3D>
          </div>
        </div>
      </div>

      {/* Bottom Links */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <Link
          href="/privacy"
          className="h-12 px-6 rounded-2xl bg-white/8 hover:bg-white/14 border border-white/15 text-white text-sm font-medium inline-flex items-center"
        >
          Read full Privacy Policy
        </Link>
        <Link
          href="/signup"
          className="h-12 px-7 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-500 to-cyan-500 hover:brightness-110 text-[#051314] text-sm font-bold inline-flex items-center gap-2 shadow-[0_12px_36px_-8px_rgba(16,185,129,0.6)]"
        >
          Create your account
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
