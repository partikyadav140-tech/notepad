"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sun,
  Moon,
  Monitor,
  Download,
  LogOut,
  Loader2,
  Eye,
  EyeOff,
  Laptop,
  X,
} from "lucide-react";
import type { PublicUser, ThemePreference } from "@/lib/types";
import { formatFullTimestamp, formatRelativeTime } from "@/lib/date";
import { useTheme } from "./ThemeProvider";
import { useToast } from "./ToastProvider";

interface ActiveSessionItem {
  id: string;
  device: string;
  ipAddress: string | null;
  isCurrent: boolean;
  lastUsedAt: string;
  createdAt: string;
}

export function SettingsClient({ user }: { user: PublicUser }) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [sessions, setSessions] = useState<ActiveSessionItem[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/settings/sessions")
      .then((r) => (r.ok ? r.json() : { sessions: [] }))
      .then((d) => {
        if (!cancelled) setSessions(Array.isArray(d.sessions) ? d.sessions : []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSessions(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const revokeSession = async (id: string) => {
    const res = await fetch(`/api/settings/sessions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
      toast("Device signed out");
    } else {
      toast("Could not revoke session.", "error");
    }
  };

  const revokeOthers = async () => {
    const res = await fetch("/api/settings/sessions/revoke-others", { method: "POST" });
    if (res.ok) {
      setSessions((prev) => prev.filter((s) => s.isCurrent));
      toast("Signed out all other devices");
    } else {
      toast("Could not revoke sessions.", "error");
    }
  };

  const themeOptions: { value: ThemePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError(null);
    if (newPassword.length < 6) {
      setPwError("New password must be at least 6 characters.");
      return;
    }
    setSavingPw(true);
    try {
      const res = await fetch("/api/settings/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPwError(data.error || "Could not update password.");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      toast("Password updated. Other sessions were signed out.");
    } finally {
      setSavingPw(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-[var(--text)]">
          Settings
        </h1>
        <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
          Manage appearance, security, and exports for your account.
        </p>
      </div>

      {/* Account info */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-3">
        <h2 className="text-sm font-semibold text-[var(--text)]">Account</h2>
        <div className="flex items-center justify-between text-sm py-1">
          <span className="text-[var(--text-secondary)]">Username</span>
          <span className="font-medium text-[var(--text)]">{user.username}</span>
        </div>
        <div className="flex items-center justify-between text-sm py-1 border-t border-[var(--border)]">
          <span className="text-[var(--text-secondary)]">Member since</span>
          <span className="text-[var(--text)]">{formatFullTimestamp(user.createdAt)}</span>
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">Appearance</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Choose how Folio looks on this device and across your account.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 pt-1">
          {themeOptions.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTheme(opt.value, true)}
                className={`h-11 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
                }`}
              >
                <Icon className="w-4 h-4" />
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Password change */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">Change password</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Updating your password automatically signs out all other active sessions.
          </p>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-3">
          {pwError && (
            <div className="rounded-lg bg-[var(--danger-soft)] border border-[var(--danger)]/20 px-3 py-2 text-xs text-[var(--danger)]">
              {pwError}
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              Current password
            </label>
            <input
              type={showPw ? "text" : "password"}
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              New password
            </label>
            <div className="relative">
              <input
                type={showPw ? "text" : "password"}
                required
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full h-10 pl-3 pr-10 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingPw}
            className="h-9 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-white text-sm font-medium inline-flex items-center gap-1.5 disabled:opacity-65 cursor-pointer"
          >
            {savingPw && <Loader2 className="w-4 h-4 animate-spin" />}
            Update password
          </button>
        </form>
      </section>

      {/* Active devices */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[var(--text)]">Active devices</h2>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Browsers currently signed in to your account.
            </p>
          </div>
          {sessions.length > 1 && (
            <button
              type="button"
              onClick={() => void revokeOthers()}
              className="text-xs font-medium text-[var(--danger)] hover:underline cursor-pointer shrink-0"
            >
              Sign out others
            </button>
          )}
        </div>
        {loadingSessions ? (
          <div className="py-3 text-xs text-[var(--text-muted)]">Loading devices…</div>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {sessions.map((s) => (
              <div key={s.id} className="py-2.5 flex items-center justify-between gap-3 text-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Laptop className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-[var(--text)] truncate">{s.device}</span>
                      {s.isCurrent && (
                        <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                          This device
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      Active {formatRelativeTime(s.lastUsedAt)}
                    </div>
                  </div>
                </div>
                {!s.isCurrent && (
                  <button
                    type="button"
                    onClick={() => void revokeSession(s.id)}
                    aria-label={`Sign out ${s.device}`}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Export data */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">Export your data</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            Download a portable copy of all your notes and diaries anytime.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <a
            href="/api/export?format=json"
            className="h-9 px-3.5 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-hover)] text-sm font-medium text-[var(--text)] inline-flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </a>
          <a
            href="/api/export?format=md"
            className="h-9 px-3.5 rounded-xl border border-[var(--border)] hover:bg-[var(--surface-hover)] text-sm font-medium text-[var(--text)] inline-flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            Export Markdown
          </a>
        </div>
      </section>

      {/* Sign out */}
      <section className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold text-[var(--text)]">Sign out</h2>
          <p className="text-xs text-[var(--text-secondary)] mt-0.5">
            End your session on this browser.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="h-9 px-4 rounded-xl border border-[var(--danger)]/30 text-[var(--danger)] hover:bg-[var(--danger-soft)] text-sm font-medium inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </section>
    </div>
  );
}
