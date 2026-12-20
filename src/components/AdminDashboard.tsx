"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Users,
  FileText,
  BookOpen,
  History,
  Search,
  LogOut,
  Ban,
  CheckCircle2,
  Trash2,
  Eye,
  X,
  KeyRound,
  Loader2,
} from "lucide-react";
import type {
  AdminDiaryItem,
  AdminNoteItem,
  AdminUserSummary,
  AuditLogItem,
} from "@/lib/types";
import { formatFullTimestamp, formatRelativeTime } from "@/lib/date";
import { ConfirmModal } from "./ConfirmModal";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { useToast } from "./ToastProvider";

type Tab = "users" | "notes" | "diaries" | "logs";

export function AdminDashboard({
  adminUsername,
  overview: initialOverview,
  initialUsers,
  initialNotes,
  initialDiaries,
  initialLogs,
  initialTab = "users",
}: {
  adminUsername: string;
  overview: {
    totalUsers: number;
    activeUsers: number;
    totalNotes: number;
    totalDiaries: number;
  };
  initialUsers: AdminUserSummary[];
  initialNotes: AdminNoteItem[];
  initialDiaries: AdminDiaryItem[];
  initialLogs: AuditLogItem[];
  initialTab?: Tab;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [tab, setTab] = useState<Tab>(initialTab);
  const [users, setUsers] = useState(initialUsers);
  const [notes, setNotes] = useState(initialNotes);
  const [diaries, setDiaries] = useState(initialDiaries);
  const [logs, setLogs] = useState(initialLogs);
  const [cleaningTrash, setCleaningTrash] = useState(false);

  const openNotePreview = async (n: AdminNoteItem) => {
    setPreviewNote(n);
    try {
      const res = await fetch(`/api/admin/notes/${n.id}`);
      if (res.ok) {
        const d = await res.json();
        if (d.note) setPreviewNote(d.note);
        // Refresh activity logs so note view audit appears immediately
        const lRes = await fetch("/api/admin/logs");
        if (lRes.ok) {
          const lData = await lRes.json();
          if (Array.isArray(lData.logs)) setLogs(lData.logs);
        }
      }
    } catch {}
  };

  const runTrashCleanup = async () => {
    setCleaningTrash(true);
    try {
      const res = await fetch("/api/admin/trash-cleanup", { method: "POST" });
      const d = await res.json().catch(() => ({}));
      if (res.ok) {
        toast(`Cleaned up ${d.deletedCount ?? 0} note(s) trashed over 30 days ago.`);
        router.refresh();
      } else {
        toast(d.error || "Cleanup failed.", "error");
      }
    } finally {
      setCleaningTrash(false);
    }
  };

  const liveOverview = useMemo(
    () => ({
      totalUsers: users.length,
      activeUsers: users.filter((u) => !u.isSuspended).length,
      totalNotes: notes.filter((n) => !n.isTrashed).length,
      totalDiaries: diaries.length,
    }),
    [users, notes, diaries]
  );
  void initialOverview;

  const [search, setSearch] = useState("");
  const [noteStatus, setNoteStatus] = useState<"all" | "active" | "archived" | "trash">("all");
  const [userFilterId, setUserFilterId] = useState<string>("all");
  const [diaryFilterId, setDiaryFilterId] = useState<string>("all");

  const [previewNote, setPreviewNote] = useState<AdminNoteItem | null>(null);
  const [deleteUserTarget, setDeleteUserTarget] = useState<AdminUserSummary | null>(null);
  const [deleteNoteTarget, setDeleteNoteTarget] = useState<AdminNoteItem | null>(null);
  const [resetPwUser, setResetPwUser] = useState<AdminUserSummary | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => u.username.toLowerCase().includes(q));
  }, [users, search]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (userFilterId !== "all" && n.userId !== userFilterId) return false;
      if (diaryFilterId !== "all" && n.diaryId !== diaryFilterId) return false;
      if (noteStatus === "active" && (n.isTrashed || n.isArchived)) return false;
      if (noteStatus === "archived" && (n.isTrashed || !n.isArchived)) return false;
      if (noteStatus === "trash" && !n.isTrashed) return false;
      if (q) {
        const hay = `${n.title} ${n.contentText} ${n.ownerUsername} ${n.diaryName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [notes, search, userFilterId, diaryFilterId, noteStatus]);

  const filteredDiaries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return diaries.filter((d) => {
      if (userFilterId !== "all" && d.userId !== userFilterId) return false;
      if (q) {
        const hay = `${d.name} ${d.description} ${d.ownerUsername}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [diaries, search, userFilterId]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const toggleSuspend = async (u: AdminUserSummary) => {
    const res = await fetch(`/api/admin/users/${u.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isSuspended: !u.isSuspended }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((x) => (x.id === u.id ? { ...x, isSuspended: !u.isSuspended } : x))
      );
      toast(u.isSuspended ? `Activated ${u.username}` : `Suspended ${u.username}`);
    } else {
      toast("Action failed.", "error");
    }
  };

  const confirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${deleteUserTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const uid = deleteUserTarget.id;
        setUsers((prev) => prev.filter((u) => u.id !== uid));
        setNotes((prev) => prev.filter((n) => n.userId !== uid));
        setDiaries((prev) => prev.filter((d) => d.userId !== uid));
        toast("User and associated content deleted.");
      } else {
        toast("Could not delete user.", "error");
      }
    } finally {
      setBusy(false);
      setDeleteUserTarget(null);
    }
  };

  const confirmDeleteNote = async () => {
    if (!deleteNoteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/notes/${deleteNoteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setNotes((prev) => prev.filter((n) => n.id !== deleteNoteTarget.id));
        if (previewNote?.id === deleteNoteTarget.id) setPreviewNote(null);
        toast("Note deleted.");
      } else {
        toast("Could not delete note.", "error");
      }
    } finally {
      setBusy(false);
      setDeleteNoteTarget(null);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetPwUser || newPassword.length < 6) {
      toast("Password must be at least 6 characters.", "error");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${resetPwUser.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });
      if (res.ok) {
        toast(`Password reset for ${resetPwUser.username}`);
        setResetPwUser(null);
        setNewPassword("");
      } else {
        const d = await res.json().catch(() => ({}));
        toast(d.error || "Reset failed.", "error");
      }
    } finally {
      setBusy(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "users", label: "Users", icon: Users },
    { id: "notes", label: "All Notes", icon: FileText },
    { id: "diaries", label: "All Diaries", icon: BookOpen },
    { id: "logs", label: "Activity", icon: History },
  ];

  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text)] relative overflow-x-hidden">
      <AmbientBackdrop variant="emerald" />
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-14 px-4 sm:px-6 bg-[var(--surface)] backdrop-blur-2xl border-b border-[var(--border)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-[#051314] flex items-center justify-center shrink-0 shadow-md">
            <Shield className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">Folio Admin</div>
            <div className="text-[11px] text-[var(--text-muted)] truncate">
              Signed in as {adminUsername}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="h-8 px-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-hover)] text-xs font-medium text-[var(--text)] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign out
        </button>
      </header>

      <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Compact Overview */}
        <div className="space-y-3">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Total users" value={liveOverview.totalUsers} />
            <StatCard label="Active users" value={liveOverview.activeUsers} />
            <StatCard label="Total notes" value={liveOverview.totalNotes} />
            <StatCard label="Total diaries" value={liveOverview.totalDiaries} />
          </div>
          {users.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <span className="text-[var(--text-muted)] font-medium">Recent signups:</span>
                {users.slice(0, 4).map((u) => (
                  <a
                    key={u.id}
                    href={`/admin/users/${u.id}`}
                    className="px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[var(--text)] hover:text-[var(--accent)] transition"
                  >
                    @{u.username}
                  </a>
                ))}
              </div>
              <button
                type="button"
                onClick={runTrashCleanup}
                disabled={cleaningTrash}
                className="px-2.5 py-1 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-hover)] text-[var(--text)] font-medium cursor-pointer disabled:opacity-60 shrink-0"
              >
                {cleaningTrash ? "Cleaning…" : "Clean 30d+ trash"}
              </button>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 border-b border-[var(--border)] overflow-x-auto no-scrollbar">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setSearch("");
                }}
                className={`shrink-0 px-3.5 py-2.5 text-sm font-medium inline-flex items-center gap-2 border-b-2 transition cursor-pointer ${active
                    ? "border-[var(--accent)] text-[var(--accent)]"
                    : "border-transparent text-[var(--text-secondary)] hover:text-[var(--text)]"
                  }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Search & Filters */}
        {tab !== "logs" && (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  tab === "users"
                    ? "Search usernames…"
                    : tab === "notes"
                      ? "Search notes, content, or owners…"
                      : "Search diaries or owners…"
                }
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </div>
            {(tab === "notes" || tab === "diaries") && (
              <select
                value={userFilterId}
                onChange={(e) => {
                  setUserFilterId(e.target.value);
                  setDiaryFilterId("all");
                }}
                className="h-10 px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)]"
              >
                <option value="all">All users</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username}
                  </option>
                ))}
              </select>
            )}
            {tab === "notes" && (
              <select
                value={noteStatus}
                onChange={(e) => setNoteStatus(e.target.value as typeof noteStatus)}
                className="h-10 px-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm text-[var(--text)]"
              >
                <option value="all">All statuses</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
                <option value="trash">Trash</option>
              </select>
            )}
            {tab === "notes" && diaryFilterId !== "all" && (
              <button
                type="button"
                onClick={() => setDiaryFilterId("all")}
                className="h-10 px-3 rounded-xl border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] cursor-pointer"
              >
                Clear diary filter
              </button>
            )}
          </div>
        )}

        {/* Users Tab */}
        {tab === "users" && (
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] overflow-x-auto">
            {filteredUsers.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--text-secondary)]">
                No users found.
              </div>
            ) : (
              <table className="w-full text-sm text-left min-w-[640px]">
                <thead className="border-b border-[var(--border)] text-xs text-[var(--text-muted)] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4 font-medium">Username</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Notes</th>
                    <th className="py-3 px-4 font-medium">Diaries</th>
                    <th className="py-3 px-4 font-medium">Last login</th>
                    <th className="py-3 px-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-[var(--surface-subtle)]/50">
                      <td className="py-3 px-4 font-medium text-[var(--text)]">
                        <a href={`/admin/users/${u.id}`} className="hover:text-[var(--accent)] hover:underline">
                          {u.username}
                        </a>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${u.isSuspended
                              ? "bg-[var(--danger-soft)] text-[var(--danger)]"
                              : "bg-emerald-500/10 text-[var(--success)]"
                            }`}
                        >
                          {u.isSuspended ? "Suspended" : "Active"}
                        </span>
                      </td>
                      <td className="py-3 px-4 tabular-nums">
                        <button
                          type="button"
                          onClick={() => {
                            setUserFilterId(u.id);
                            setDiaryFilterId("all");
                            setTab("notes");
                          }}
                          className="text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          {u.noteCount}
                        </button>
                      </td>
                      <td className="py-3 px-4 tabular-nums">
                        <button
                          type="button"
                          onClick={() => {
                            setUserFilterId(u.id);
                            setTab("diaries");
                          }}
                          className="text-[var(--accent)] hover:underline cursor-pointer"
                        >
                          {u.diaryCount}
                        </button>
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">
                        {u.lastLoginAt ? formatRelativeTime(u.lastLoginAt) : "Never"}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="Reset password"
                            onClick={() => {
                              setResetPwUser(u);
                              setNewPassword("");
                            }}
                            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] cursor-pointer"
                          >
                            <KeyRound className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            title={u.isSuspended ? "Activate user" : "Suspend user"}
                            onClick={() => toggleSuspend(u)}
                            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)] cursor-pointer"
                          >
                            {u.isSuspended ? (
                              <CheckCircle2 className="w-4 h-4 text-[var(--success)]" />
                            ) : (
                              <Ban className="w-4 h-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            title="Delete user"
                            onClick={() => setDeleteUserTarget(u)}
                            className="p-1.5 rounded-lg text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {/* Notes Tab */}
        {tab === "notes" && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredNotes.length === 0 ? (
              <div className="col-span-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-10 text-center text-sm text-[var(--text-secondary)]">
                No notes match the current filter.
              </div>
            ) : (
              filteredNotes.map((n) => (
                <div
                  key={n.id}
                  className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-4 flex flex-col gap-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[var(--text)] truncate">
                      {n.title.trim() || "Untitled note"}
                    </h3>
                    <span className="text-[10.5px] uppercase px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--text-muted)] shrink-0">
                      {n.isTrashed ? "Trash" : n.isArchived ? "Archived" : "Active"}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3 flex-1">
                    {n.contentText.trim() || "Empty note"}
                  </p>
                  <div className="pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
                    <span className="truncate">
                      @{n.ownerUsername}
                      {n.diaryName ? ` · ${n.diaryName}` : ""}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => void openNotePreview(n)}
                        className="p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
                        title="Read note"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteNoteTarget(n)}
                        className="p-1.5 rounded-lg hover:bg-[var(--danger-soft)] text-[var(--danger)] cursor-pointer"
                        title="Delete note"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Diaries Tab */}
        {tab === "diaries" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredDiaries.length === 0 ? (
              <div className="col-span-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-10 text-center text-sm text-[var(--text-secondary)]">
                No diaries match the current filter.
              </div>
            ) : (
              filteredDiaries.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setUserFilterId(d.userId);
                    setDiaryFilterId(d.id);
                    setTab("notes");
                  }}
                  className="text-left rounded-2xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--border-strong)] p-4 transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: d.color }}
                    />
                    <h3 className="text-[15px] font-semibold text-[var(--text)] truncate">
                      {d.name}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-2">
                    {d.description || "No description"}
                  </p>
                  <div className="mt-3 pt-2.5 border-t border-[var(--border)] flex items-center justify-between text-[11.5px] text-[var(--text-muted)]">
                    <span>@{d.ownerUsername}</span>
                    <span className="tabular-nums">
                      {d.noteCount} {d.noteCount === 1 ? "note" : "notes"}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* Logs Tab */}
        {tab === "logs" && (
          <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] divide-y divide-[var(--border)]">
            {logs.length === 0 ? (
              <div className="p-10 text-center text-sm text-[var(--text-secondary)]">
                No activity recorded yet.
              </div>
            ) : (
              logs.map((log) => (
                <div
                  key={log.id}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-sm"
                >
                  <div>
                    <span className="font-medium text-[var(--text)]">
                      {log.actorUsername || "system"}
                    </span>{" "}
                    <span className="text-[var(--text-secondary)] font-mono text-xs">
                      {log.action}
                    </span>
                  </div>
                  <span className="text-xs text-[var(--text-muted)]">
                    {formatFullTimestamp(log.createdAt)}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Read-only Note Preview Modal */}
      {previewNote && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setPreviewNote(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85dvh] rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xl flex flex-col overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[var(--border)] flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-lg font-semibold text-[var(--text)] truncate">
                  {previewNote.title.trim() || "Untitled note"}
                </h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  @{previewNote.ownerUsername}
                  {previewNote.diaryName ? ` · ${previewNote.diaryName}` : ""} ·{" "}
                  {previewNote.entryDate} · {previewNote.wordCount} words · Updated{" "}
                  {formatFullTimestamp(previewNote.updatedAt)}
                </p>
                {previewNote.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {previewNote.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[11px] text-[var(--text-secondary)]"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setDeleteNoteTarget(previewNote)}
                  className="p-1.5 rounded-lg text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                  aria-label="Delete note"
                  title="Delete note"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewNote(null)}
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                  aria-label="Close preview"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div
              className="p-5 overflow-y-auto text-[15px] leading-relaxed text-[var(--text)] folio-prose"
              dangerouslySetInnerHTML={{ __html: previewNote.contentHtml }}
            />
          </div>
        </div>
      )}

      {/* Reset User Password Modal */}
      {resetPwUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
          onClick={() => setResetPwUser(null)}
        >
          <form
            onSubmit={handleResetPassword}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-4 shadow-xl"
          >
            <h3 className="text-base font-semibold">
              Reset password for {resetPwUser.username}
            </h3>
            <input
              type="password"
              autoFocus
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 chars)"
              className="w-full h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setResetPwUser(null)}
                className="h-9 px-3.5 rounded-xl border border-[var(--border)] text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="h-9 px-3.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Reset
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteUserTarget)}
        title={`Delete user “${deleteUserTarget?.username ?? ""}”?`}
        description="This permanently removes the user account along with all of their diaries, notes, and active sessions."
        confirmLabel="Delete user"
        destructive
        loading={busy}
        onConfirm={confirmDeleteUser}
        onClose={() => setDeleteUserTarget(null)}
      />

      <ConfirmModal
        open={Boolean(deleteNoteTarget)}
        title="Delete this note?"
        description="This permanently deletes the note from the database."
        confirmLabel="Delete note"
        destructive
        loading={busy}
        onConfirm={confirmDeleteNote}
        onClose={() => setDeleteNoteTarget(null)}
      />
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-[var(--surface)] border border-[var(--border)] folio-card-3d p-4">
      <div className="text-xs text-[var(--text-secondary)]">{label}</div>
      <div className="mt-1 text-2xl font-bold tabular-nums tracking-[-0.02em] folio-gradient-text">
        {value}
      </div>
    </div>
  );
}
