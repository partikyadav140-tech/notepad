"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import LinkExt from "@tiptap/extension-link";
import TextAlign from "@tiptap/extension-text-align";
import TaskList from "@tiptap/extension-task-list";
import TaskItem from "@tiptap/extension-task-item";
import Placeholder from "@tiptap/extension-placeholder";
import Highlight from "@tiptap/extension-highlight";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  CheckSquare,
  Quote,
  Minus,
  Link2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Undo2,
  Redo2,
  Highlighter,
  Pin,
  Star,
  SlidersHorizontal,
  Search,
  X,
  Check,
  CloudOff,
  Loader2,
  Copy,
  Download,
  Files,
  Archive,
  ArchiveRestore,
  Trash2,
  RotateCcw,
  Plus,
  ChevronUp,
  ChevronDown,
  ImagePlus,
  Printer,
  WifiOff,
  Maximize2,
  Minimize2,
  History,
  Calendar,
} from "lucide-react";
import { MOOD_OPTIONS, NOTE_COLORS, type Attachment, type Diary, type Note } from "@/lib/types";
import { formatFullTimestamp } from "@/lib/date";
import { downloadTextFile, escapeHtml, htmlToMarkdown, slugifyFilename } from "@/lib/export";
import { ConfirmModal } from "./ConfirmModal";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { useToast } from "./ToastProvider";
import { useTheme } from "./ThemeProvider";

type SaveState = "saved" | "saving" | "unsaved" | "error";

export function NoteEditor({
  initialNote,
  diaries,
}: {
  initialNote: Note;
  diaries: Diary[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { resolvedTheme } = useTheme();

  const [note, setNote] = useState<Note>(initialNote);
  const [title, setTitle] = useState(initialNote.title);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [wordCount, setWordCount] = useState(initialNote.wordCount);
  const [charCount, setCharCount] = useState(initialNote.charCount);
  const [panelOpen, setPanelOpen] = useState(false);
  const [findOpen, setFindOpen] = useState(false);
  const [findQuery, setFindQuery] = useState("");
  const [activeMatchIdx, setActiveMatchIdx] = useState(0);
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [busyDelete, setBusyDelete] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [recoveredDraft, setRecoveredDraft] = useState<{
    title: string;
    contentHtml: string;
    contentText: string;
    savedAt: number;
  } | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [storageConfigured, setStorageConfigured] = useState<boolean>(true);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [versions, setVersions] = useState<
    { id: string; title: string; contentHtml: string; wordCount: number; createdAt: string }[]
  >([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [slashMenu, setSlashMenu] = useState<{
    open: boolean;
    query: string;
    top: number;
    left: number;
    from: number;
    to: number;
    index: number;
  }>({ open: false, query: "", top: 0, left: 0, from: 0, to: 0, index: 0 });

  const dirtyRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const activeSavePromiseRef = useRef<Promise<void> | null>(null);
  const pendingPayloadRef = useRef<{ title: string; contentHtml: string; contentText: string } | null>(null);
  const titleRef = useRef(initialNote.title);
  const findInputRef = useRef<HTMLInputElement>(null);
  const editorContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const draftKey = `folio_draft_${initialNote.id}`;

  const editor = useEditor({
    immediatelyRender: false,
    editable: !note.isTrashed,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Highlight,
      LinkExt.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: {
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      Placeholder.configure({
        placeholder: "Start writing…",
      }),
    ],
    content: initialNote.contentHtml || "<p></p>",
    editorProps: {
      attributes: {
        class: "folio-editor",
        spellcheck: "true",
      },
    },
    onUpdate: ({ editor: ed }) => {
      const text = ed.getText({ blockSeparator: "\n" });
      const trimmed = text.trim();
      setWordCount(trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0);
      setCharCount(text.length);
      scheduleAutosave(titleRef.current, ed.getHTML(), text);

      // Detect slash command token (/query) at cursor
      const { from } = ed.state.selection;
      const $from = ed.state.doc.resolve(from);
      const textBefore = $from.parent.textBetween(0, $from.parentOffset, undefined, "\ufffc");
      const match = textBefore.match(/(?:^|\s)\/([a-zA-Z0-9]*)$/);
      if (match && !note.isTrashed) {
        const q = match[1] ?? "";
        const tokenStart = from - q.length - 1;
        try {
          const coords = ed.view.coordsAtPos(from);
          setSlashMenu((prev) => ({
            open: true,
            query: q,
            top: Math.min(coords.bottom + 6, window.innerHeight - 280),
            left: Math.min(coords.left, window.innerWidth - 240),
            from: tokenStart,
            to: from,
            index: prev.open && prev.query === q ? prev.index : 0,
          }));
        } catch {
          setSlashMenu((prev) => ({ ...prev, open: false }));
        }
      } else {
        setSlashMenu((prev) => (prev.open ? { ...prev, open: false } : prev));
      }
    },
  });

  useEffect(() => {
    editor?.setEditable(!note.isTrashed);
  }, [editor, note.isTrashed]);

  // Load image attachments metadata
  useEffect(() => {
    let cancelled = false;
    fetch(`/api/attachments?noteId=${note.id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (cancelled || !d) return;
        setAttachments(Array.isArray(d.attachments) ? d.attachments : []);
        setStorageConfigured(Boolean(d.storageConfigured));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [note.id]);

  // Detect any newer temporary unsaved draft for safe recovery
  useEffect(() => {
    if (initialNote.isTrashed) return;
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        title: string;
        contentHtml: string;
        contentText: string;
        savedAt: number;
      };
      const serverMs = new Date(initialNote.updatedAt).getTime();
      const differs =
        parsed.title !== initialNote.title || parsed.contentHtml !== initialNote.contentHtml;
      if (parsed.savedAt > serverMs && differs) {
        setRecoveredDraft(parsed);
      } else {
        sessionStorage.removeItem(draftKey);
      }
    } catch {
      // Ignore storage parsing errors
    }
  }, [draftKey, initialNote.contentHtml, initialNote.isTrashed, initialNote.title, initialNote.updatedAt]);

  /**
   * Single-flight autosave queue: strictly serializes PATCH requests so older
   * saves can never race and overwrite newer edits.
   */
  const flushSave = useCallback(async (): Promise<void> => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (retryTimerRef.current) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setIsOffline(true);
      setSaveState("error");
      return;
    }

    if (activeSavePromiseRef.current) {
      await activeSavePromiseRef.current;
      if (!pendingPayloadRef.current) return;
    }

    const runLoop = async () => {
      while (pendingPayloadRef.current) {
        const payload = pendingPayloadRef.current;
        pendingPayloadRef.current = null;
        setSaveState("saving");

        try {
          const res = await fetch(`/api/notes/${note.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          if (!res.ok) {
            throw new Error("Save failed");
          }
          const data = await res.json();
          setNote((prev) => ({
            ...prev,
            ...data.note,
          }));
        } catch {
          if (!pendingPayloadRef.current) {
            pendingPayloadRef.current = payload;
          }
          dirtyRef.current = true;
          setSaveState("error");
          // Safe single retry after 3.5s when online
          if (typeof navigator !== "undefined" && navigator.onLine) {
            retryTimerRef.current = window.setTimeout(() => {
              if (dirtyRef.current && pendingPayloadRef.current) {
                void flushSave();
              }
            }, 3500);
          }
          return;
        }
      }
      dirtyRef.current = false;
      setSaveState("saved");
      try {
        sessionStorage.removeItem(draftKey);
      } catch {}
    };

    const p = runLoop();
    activeSavePromiseRef.current = p;
    try {
      await p;
    } finally {
      activeSavePromiseRef.current = null;
    }
  }, [note.id, draftKey]);

  const scheduleAutosave = useCallback(
    (nextTitle: string, nextHtml: string, nextText: string) => {
      dirtyRef.current = true;
      const payload = {
        title: nextTitle,
        contentHtml: nextHtml,
        contentText: nextText,
      };
      pendingPayloadRef.current = payload;
      try {
        sessionStorage.setItem(
          draftKey,
          JSON.stringify({ ...payload, savedAt: Date.now() })
        );
      } catch {}
      setSaveState("unsaved");
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        void flushSave();
      }, 750);
    },
    [flushSave, draftKey]
  );

  // Sync automatically when connectivity returns
  useEffect(() => {
    const onOffline = () => setIsOffline(true);
    const onOnline = () => {
      setIsOffline(false);
      if (dirtyRef.current && pendingPayloadRef.current) {
        void flushSave();
      }
    };
    setIsOffline(typeof navigator !== "undefined" ? !navigator.onLine : false);
    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    };
  }, [flushSave]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    titleRef.current = val;
    const html = editor?.getHTML() ?? note.contentHtml;
    const text = editor?.getText({ blockSeparator: "\n" }) ?? note.contentText;
    scheduleAutosave(val, html, text);
  };

  // Warn before unloading if unsaved changes remain
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  // Flush on page hide / tab switch
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden" && dirtyRef.current) {
        void flushSave();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [flushSave]);

  // Load version history when details drawer opens
  useEffect(() => {
    if (!panelOpen) return;
    let cancelled = false;
    setLoadingVersions(true);
    fetch(`/api/notes/${note.id}/versions`)
      .then((r) => (r.ok ? r.json() : { versions: [] }))
      .then((d) => {
        if (!cancelled) setVersions(Array.isArray(d.versions) ? d.versions : []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingVersions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [panelOpen, note.id]);

  const slashCommands = useMemo(() => {
    const todayStr = new Date().toLocaleDateString(undefined, {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    const list = [
      { id: "h1", label: "Heading 1", hint: "Large title", icon: Heading1, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleHeading({ level: 1 }).run() },
      { id: "h2", label: "Heading 2", hint: "Section heading", icon: Heading2, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleHeading({ level: 2 }).run() },
      { id: "h3", label: "Heading 3", hint: "Small heading", icon: Heading3, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleHeading({ level: 3 }).run() },
      { id: "todo", label: "Checklist", hint: "Task list", icon: CheckSquare, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleTaskList().run() },
      { id: "bullet", label: "Bullet list", hint: "Simple list", icon: List, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleBulletList().run() },
      { id: "number", label: "Numbered list", hint: "Ordered list", icon: ListOrdered, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleOrderedList().run() },
      { id: "quote", label: "Quote", hint: "Blockquote", icon: Quote, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().toggleBlockquote().run() },
      { id: "hr", label: "Divider", hint: "Horizontal line", icon: Minus, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().setHorizontalRule().run() },
      { id: "date", label: "Today's date", hint: todayStr, icon: Calendar, run: (ed: NonNullable<typeof editor>) => ed.chain().focus().insertContent(todayStr).run() },
    ];
    const q = slashMenu.query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
  }, [slashMenu.query]);

  const executeSlashCommand = useCallback(
    (cmdIdx: number) => {
      if (!editor) return;
      const cmd = slashCommands[cmdIdx];
      if (!cmd) return;
      editor.chain().focus().deleteRange({ from: slashMenu.from, to: slashMenu.to }).run();
      cmd.run(editor);
      setSlashMenu((prev) => ({ ...prev, open: false }));
    },
    [editor, slashCommands, slashMenu.from, slashMenu.to]
  );

  // Global editor shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (slashMenu.open && slashCommands.length > 0) {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setSlashMenu((prev) => ({ ...prev, index: (prev.index + 1) % slashCommands.length }));
          return;
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setSlashMenu((prev) => ({
            ...prev,
            index: (prev.index - 1 + slashCommands.length) % slashCommands.length,
          }));
          return;
        }
        if (e.key === "Enter") {
          e.preventDefault();
          executeSlashCommand(Math.min(slashMenu.index, slashCommands.length - 1));
          return;
        }
        if (e.key === "Escape") {
          e.preventDefault();
          setSlashMenu((prev) => ({ ...prev, open: false }));
          return;
        }
      }

      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "s") {
        e.preventDefault();
        void flushSave();
      } else if (mod && e.key.toLowerCase() === "f") {
        e.preventDefault();
        setFindOpen(true);
        setTimeout(() => findInputRef.current?.focus(), 20);
      } else if (e.key === "Escape") {
        if (linkDialogOpen) setLinkDialogOpen(false);
        else if (findOpen) setFindOpen(false);
        else if (panelOpen) setPanelOpen(false);
        else if (focusMode) setFocusMode(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    flushSave,
    findOpen,
    linkDialogOpen,
    panelOpen,
    focusMode,
    slashMenu.open,
    slashMenu.index,
    slashCommands.length,
    executeSlashCommand,
  ]);

  const patchMeta = async (updates: Record<string, unknown>, message?: string) => {
    try {
      const res = await fetch(`/api/notes/${note.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast(data.error || "Could not update note.", "error");
        return;
      }
      const { note: updated } = await res.json();
      setNote(updated);
      if (message) toast(message);
    } catch {
      toast("Network error.", "error");
    }
  };

  const handleBack = async () => {
    if (dirtyRef.current || activeSavePromiseRef.current) {
      await flushSave();
    }
    if (typeof window !== "undefined" && window.history.length > 1) {
      const ref = document.referrer;
      if (!ref || ref.startsWith(window.location.origin)) {
        router.back();
        return;
      }
    }
    router.push("/dashboard");
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = tagInput.trim().slice(0, 32);
    if (!clean) return;
    if (note.tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTagInput("");
      return;
    }
    const nextTags = [...note.tags, clean];
    setTagInput("");
    await patchMeta({ tags: nextTags });
  };

  const handleRemoveTag = async (tag: string) => {
    const nextTags = note.tags.filter((t) => t !== tag);
    await patchMeta({ tags: nextTags });
  };

  const handleDuplicate = async () => {
    if (dirtyRef.current) await flushSave();
    const res = await fetch(`/api/notes/${note.id}/duplicate`, { method: "POST" });
    if (res.ok) {
      const { note: copy } = await res.json();
      toast("Note duplicated");
      router.push(`/notes/${copy.id}`);
    } else {
      toast("Could not duplicate note.", "error");
    }
  };

  const handleDeleteForever = async () => {
    setBusyDelete(true);
    try {
      const res = await fetch(`/api/notes/${note.id}`, { method: "DELETE" });
      if (res.ok) {
        toast("Note permanently deleted");
        router.replace("/trash");
        router.refresh();
      } else {
        toast("Could not delete note.", "error");
      }
    } finally {
      setBusyDelete(false);
      setDeleteOpen(false);
    }
  };

  const handleCopyNote = async () => {
    const plain = `${title.trim() ? title.trim() + "\n\n" : ""}${editor?.getText({ blockSeparator: "\n" }) ?? note.contentText
      }`;
    try {
      await navigator.clipboard.writeText(plain);
      toast("Copied to clipboard");
    } catch {
      toast("Could not copy note.", "error");
    }
  };

  const handleExport = (format: "md" | "txt" | "html") => {
    const base = slugifyFilename(title || "untitled-note");
    const html = editor?.getHTML() ?? note.contentHtml;
    const text = editor?.getText({ blockSeparator: "\n" }) ?? note.contentText;
    if (format === "md") {
      const md = `# ${title.trim() || "Untitled"}\n\n${htmlToMarkdown(html)}\n`;
      downloadTextFile(`${base}.md`, md, "text/markdown;charset=utf-8");
    } else if (format === "txt") {
      const txt = `${title.trim() ? title.trim() + "\n\n" : ""}${text}`;
      downloadTextFile(`${base}.txt`, txt, "text/plain;charset=utf-8");
    } else {
      const safeTitle = escapeHtml(title.trim() || "Untitled");
      const doc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title></head><body><h1>${safeTitle}</h1>${html}</body></html>`;
      downloadTextFile(`${base}.html`, doc, "text/html;charset=utf-8");
    }
    toast(`Exported as .${format}`);
  };

  const openLinkDialog = () => {
    const existing = editor?.getAttributes("link").href ?? "";
    setLinkUrl(existing);
    setLinkDialogOpen(true);
  };

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;
    const trimmed = linkUrl.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      setLinkDialogOpen(false);
      return;
    }
    const safeUrl = /^(https?:\/\/|mailto:)/i.test(trimmed) ? trimmed : `https://${trimmed}`;
    editor.chain().focus().extendMarkRange("link").setLink({ href: safeUrl }).run();
    setLinkDialogOpen(false);
  };

  const findMatchCount = useMemo(() => {
    const q = findQuery.trim().toLowerCase();
    if (!q) return 0;
    const hay = `${editor?.getText({ blockSeparator: "\n" }) ?? note.contentText}`.toLowerCase();
    let idx = 0;
    let count = 0;
    while ((idx = hay.indexOf(q, idx)) !== -1) {
      count += 1;
      idx += q.length;
    }
    return count;
  }, [findQuery, editor, note.contentText, charCount]);

  // Real live DOM highlighting & scrolling using CSS Custom Highlight API
  useEffect(() => {
    const cssAny = globalThis as unknown as {
      CSS?: { highlights?: Map<string, unknown> };
      Highlight?: new (...ranges: Range[]) => unknown;
    };
    const highlights = cssAny.CSS?.highlights;
    const HighlightCtor = cssAny.Highlight;
    if (!highlights || !HighlightCtor) return;

    const clearHighlights = () => {
      highlights.delete("folio-find");
      highlights.delete("folio-find-active");
    };

    const q = findQuery.trim().toLowerCase();
    const container = editorContainerRef.current;
    if (!findOpen || !q || !container) {
      clearHighlights();
      return;
    }

    const ranges: Range[] = [];
    const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      const text = node.textContent ?? "";
      const lower = text.toLowerCase();
      let start = 0;
      let pos: number;
      while ((pos = lower.indexOf(q, start)) !== -1) {
        const range = document.createRange();
        range.setStart(node, pos);
        range.setEnd(node, pos + q.length);
        ranges.push(range);
        start = pos + q.length;
      }
    }

    clearHighlights();
    if (ranges.length === 0) return;

    const clamped = Math.min(activeMatchIdx, ranges.length - 1);
    highlights.set("folio-find", new HighlightCtor(...ranges));
    highlights.set("folio-find-active", new HighlightCtor(ranges[clamped]));

    const activeRange = ranges[clamped];
    const el =
      activeRange.startContainer instanceof Element
        ? activeRange.startContainer
        : activeRange.startContainer.parentElement;
    el?.scrollIntoView({ behavior: "smooth", block: "center" });

    return () => clearHighlights();
  }, [findOpen, findQuery, activeMatchIdx, charCount]);

  const colorDef = NOTE_COLORS.find((c) => c.id === note.color);
  const pageBg =
    colorDef && colorDef.id !== "none"
      ? resolvedTheme === "dark"
        ? colorDef.dark
        : colorDef.light
      : "var(--bg)";

  return (
    <div
      style={{ backgroundColor: pageBg }}
      className="min-h-dvh flex flex-col text-[var(--text)] transition-colors duration-200 relative overflow-x-hidden"
    >
      <AmbientBackdrop />
      {/* Top Distraction-Free Header */}
      <header className="sticky top-0 z-30 h-14 px-2 sm:px-4 flex items-center justify-between gap-2 bg-[var(--surface)] backdrop-blur-2xl border-b border-[var(--border)] safe-top">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)] transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          {/* Autosave Status Indicator */}
          <div className="flex items-center gap-1.5 text-xs px-2 py-1 rounded-lg select-none">
            {saveState === "saving" && (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--text-muted)]" />
                <span className="text-[var(--text-secondary)]">Saving…</span>
              </>
            )}
            {saveState === "saved" && (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                <span className="text-[var(--text-muted)]">Saved</span>
              </>
            )}
            {saveState === "unsaved" && (
              <span className="text-[var(--text-muted)]">Editing…</span>
            )}
            {saveState === "error" && (
              <button
                type="button"
                onClick={() => void flushSave()}
                className="inline-flex items-center gap-1 text-[var(--danger)] hover:underline cursor-pointer"
              >
                {isOffline ? <WifiOff className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5" />}
                {isOffline ? "Offline · Draft kept" : "Retry save"}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              setFindOpen((o) => !o);
              setTimeout(() => findInputRef.current?.focus(), 20);
            }}
            aria-label="Find in note"
            title="Find in note (Ctrl+F)"
            className={`p-2 rounded-xl transition cursor-pointer ${findOpen
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
              }`}
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() => patchMeta({ isPinned: !note.isPinned }, note.isPinned ? "Unpinned" : "Pinned")}
            aria-label={note.isPinned ? "Unpin note" : "Pin note"}
            title={note.isPinned ? "Unpin" : "Pin"}
            className={`p-2 rounded-xl transition cursor-pointer ${note.isPinned
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
              }`}
          >
            <Pin className="w-[18px] h-[18px]" />
          </button>
          <button
            type="button"
            onClick={() =>
              patchMeta(
                { isFavorite: !note.isFavorite },
                note.isFavorite ? "Removed from favorites" : "Added to favorites"
              )
            }
            aria-label={note.isFavorite ? "Remove from favorites" : "Add to favorites"}
            title={note.isFavorite ? "Unfavorite" : "Favorite"}
            className={`p-2 rounded-xl transition cursor-pointer ${note.isFavorite
                ? "text-amber-500 bg-amber-500/10"
                : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
              }`}
          >
            <Star className={`w-[18px] h-[18px] ${note.isFavorite ? "fill-amber-500" : ""}`} />
          </button>
          <button
            type="button"
            onClick={() => {
              setFocusMode((f) => {
                if (!f) setPanelOpen(false);
                return !f;
              });
            }}
            aria-label={focusMode ? "Exit focus mode" : "Enter focus mode"}
            title={focusMode ? "Exit focus mode (Esc)" : "Focus mode"}
            className={`hidden sm:inline-flex p-2 rounded-xl transition cursor-pointer ${
              focusMode
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
            }`}
          >
            {focusMode ? <Minimize2 className="w-[18px] h-[18px]" /> : <Maximize2 className="w-[18px] h-[18px]" />}
          </button>
          <button
            type="button"
            onClick={() => setPanelOpen((o) => !o)}
            aria-label="Note details and options"
            title="Details & options"
            className={`p-2 rounded-xl transition cursor-pointer ${panelOpen
                ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
              }`}
          >
            <SlidersHorizontal className="w-[18px] h-[18px]" />
          </button>
        </div>
      </header>

      {/* Trash Banner */}
      {note.isTrashed && (
        <div className="px-4 py-2.5 bg-[var(--danger-soft)] border-b border-[var(--danger)]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--danger)]">
          <span>This note is in Trash and is read-only.</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => patchMeta({ isTrashed: false }, "Note restored")}
              className="px-2.5 py-1 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-[var(--text)] font-medium inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Restore
            </button>
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="px-2.5 py-1 rounded-lg bg-[var(--danger)] text-white font-medium cursor-pointer"
            >
              Delete forever
            </button>
          </div>
        </div>
      )}

      {/* In-note Search Bar */}
      {findOpen && (
        <div className="sticky top-14 z-25 px-3 sm:px-4 py-2 bg-[var(--surface)] border-b border-[var(--border)] flex items-center gap-1.5">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={findInputRef}
            type="text"
            value={findQuery}
            onChange={(e) => {
              setFindQuery(e.target.value);
              setActiveMatchIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && findMatchCount > 0) {
                e.preventDefault();
                setActiveMatchIdx((i) =>
                  e.shiftKey
                    ? (i - 1 + findMatchCount) % findMatchCount
                    : (i + 1) % findMatchCount
                );
              }
            }}
            placeholder="Search within this note…"
            className="flex-1 min-w-0 bg-transparent text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {findQuery.trim() && (
            <>
              <span className="text-xs text-[var(--text-muted)] tabular-nums shrink-0 px-1">
                {findMatchCount > 0
                  ? `${Math.min(activeMatchIdx, findMatchCount - 1) + 1} / ${findMatchCount}`
                  : "0 / 0"}
              </span>
              <button
                type="button"
                disabled={findMatchCount === 0}
                onClick={() =>
                  setActiveMatchIdx((i) => (i - 1 + findMatchCount) % findMatchCount)
                }
                aria-label="Previous match"
                className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 cursor-pointer"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={findMatchCount === 0}
                onClick={() => setActiveMatchIdx((i) => (i + 1) % findMatchCount)}
                aria-label="Next match"
                className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] disabled:opacity-35 cursor-pointer"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => {
              setFindQuery("");
              setActiveMatchIdx(0);
              setFindOpen(false);
            }}
            aria-label="Close search"
            className="p-1 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Compact Responsive Formatting Toolbar */}
      {editor && !note.isTrashed && !focusMode && (
        <div
          className={`sticky ${findOpen ? "top-[6.1rem]" : "top-14"
            } z-20 bg-[var(--surface)]/92 backdrop-blur-md border-b border-[var(--border)]`}
        >
          <div className="max-w-3xl mx-auto px-2 sm:px-4 h-11 flex items-center gap-0.5 overflow-x-auto no-scrollbar">
            <ToolBtn
              active={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="Bold (Ctrl+B)"
            >
              <Bold className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="Italic (Ctrl+I)"
            >
              <Italic className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("underline")}
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              title="Underline (Ctrl+U)"
            >
              <UnderlineIcon className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("strike")}
              onClick={() => editor.chain().focus().toggleStrike().run()}
              title="Strikethrough"
            >
              <Strikethrough className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("highlight")}
              onClick={() => editor.chain().focus().toggleHighlight().run()}
              title="Highlight"
            >
              <Highlighter className="w-4 h-4" />
            </ToolBtn>

            <Divider />

            <ToolBtn
              active={editor.isActive("heading", { level: 1 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              title="Heading 1"
            >
              <Heading1 className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("heading", { level: 2 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("heading", { level: 3 })}
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              title="Heading 3"
            >
              <Heading3 className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("paragraph")}
              onClick={() => editor.chain().focus().setParagraph().run()}
              title="Paragraph"
            >
              <Pilcrow className="w-4 h-4" />
            </ToolBtn>

            <Divider />

            <ToolBtn
              active={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="Bullet list"
            >
              <List className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("orderedList")}
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              title="Numbered list"
            >
              <ListOrdered className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("taskList")}
              onClick={() => editor.chain().focus().toggleTaskList().run()}
              title="Checklist"
            >
              <CheckSquare className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="Quote"
            >
              <Quote className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={false}
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              title="Divider line"
            >
              <Minus className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive("link")}
              onClick={openLinkDialog}
              title="Insert link"
            >
              <Link2 className="w-4 h-4" />
            </ToolBtn>

            <Divider />

            <ToolBtn
              active={editor.isActive({ textAlign: "left" })}
              onClick={() => editor.chain().focus().setTextAlign("left").run()}
              title="Align left"
            >
              <AlignLeft className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive({ textAlign: "center" })}
              onClick={() => editor.chain().focus().setTextAlign("center").run()}
              title="Align center"
            >
              <AlignCenter className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={editor.isActive({ textAlign: "right" })}
              onClick={() => editor.chain().focus().setTextAlign("right").run()}
              title="Align right"
            >
              <AlignRight className="w-4 h-4" />
            </ToolBtn>

            <Divider />

            <ToolBtn
              active={false}
              disabled={!editor.can().undo()}
              onClick={() => editor.chain().focus().undo().run()}
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
            </ToolBtn>
            <ToolBtn
              active={false}
              disabled={!editor.can().redo()}
              onClick={() => editor.chain().focus().redo().run()}
              title="Redo (Ctrl+Y)"
            >
              <Redo2 className="w-4 h-4" />
            </ToolBtn>
          </div>
        </div>
      )}

      {/* Main Writing Canvas + Optional Desktop Details Drawer */}
      <div className="flex-1 flex min-h-0 relative z-10">
        <main className="flex-1 min-w-0 px-4 sm:px-8 pt-6 pb-20 safe-bottom">
          <div className="max-w-3xl mx-auto">
            {recoveredDraft && (
              <div className="mb-4 rounded-xl bg-[var(--accent-soft)] border border-[var(--accent)]/25 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text)]">
                <span>An unsaved draft from this browser session was recovered.</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTitle(recoveredDraft.title);
                      titleRef.current = recoveredDraft.title;
                      editor?.commands.setContent(recoveredDraft.contentHtml || "<p></p>");
                      scheduleAutosave(
                        recoveredDraft.title,
                        recoveredDraft.contentHtml,
                        recoveredDraft.contentText
                      );
                      setRecoveredDraft(null);
                      toast("Recovered unsaved draft");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--accent)] text-white font-medium cursor-pointer"
                  >
                    Restore draft
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        sessionStorage.removeItem(draftKey);
                      } catch {}
                      setRecoveredDraft(null);
                    }}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] cursor-pointer"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}

            <input
              type="text"
              value={title}
              readOnly={note.isTrashed}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Title"
              aria-label="Note title"
              className="w-full bg-transparent text-[26px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-tight text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none mb-2"
            />

            {/* Subtle meta row */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)] mb-5">
              <span>{note.entryDate}</span>
              {note.mood && (() => {
                const m = MOOD_OPTIONS.find((x) => x.id === note.mood);
                return m ? (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-[var(--surface-subtle)] text-[var(--text-secondary)]">
                    <span>{m.emoji}</span>
                    <span>{m.label}</span>
                  </span>
                ) : null;
              })()}
              {note.diaryName && (
                <span className="inline-flex items-center gap-1">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: note.diaryColor || "var(--accent)" }}
                  />
                  {note.diaryName}
                </span>
              )}
              <span className="tabular-nums">
                {wordCount} {wordCount === 1 ? "word" : "words"}
              </span>
              {wordCount > 0 && (
                <span className="tabular-nums">
                  {Math.max(1, Math.ceil(wordCount / 200))} min read
                </span>
              )}
              <span className="tabular-nums hidden sm:inline">
                {charCount} {charCount === 1 ? "char" : "chars"}
              </span>
            </div>

            <div ref={editorContainerRef}>
              <EditorContent editor={editor} />
            </div>

            {/* Image Attachments */}
            {attachments.length > 0 && (
              <div className="mt-8 pt-6 border-t border-[var(--border)] space-y-3">
                <h3 className="text-xs font-medium uppercase tracking-[0.06em] text-[var(--text-muted)]">
                  Attachments
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="group relative rounded-xl overflow-hidden border border-[var(--border)] bg-[var(--surface)]"
                    >
                      {att.url ? (
                        <img
                          src={att.url}
                          alt={att.filename}
                          className="w-full h-36 object-cover"
                        />
                      ) : (
                        <div className="h-36 flex items-center justify-center text-xs text-[var(--text-muted)] px-2 text-center">
                          {att.filename}
                        </div>
                      )}
                      {!note.isTrashed && (
                        <button
                          type="button"
                          onClick={async () => {
                            const r = await fetch(`/api/attachments/${att.id}`, { method: "DELETE" });
                            if (r.ok) {
                              setAttachments((prev) => prev.filter((x) => x.id !== att.id));
                              toast("Attachment removed");
                            }
                          }}
                          aria-label={`Remove ${att.filename}`}
                          className="absolute top-1.5 right-1.5 p-1 rounded-lg bg-black/60 text-white opacity-0 group-hover:opacity-100 transition cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Note Details Panel (Drawer on mobile & desktop overlay/side) */}
        {panelOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-black/30 lg:hidden"
              onClick={() => setPanelOpen(false)}
            />
            <aside className="fixed lg:sticky right-0 top-0 lg:top-[6.25rem] z-50 lg:z-10 w-[86vw] max-w-[320px] h-dvh lg:h-[calc(100dvh-6.25rem)] bg-[var(--surface)] border-l border-[var(--border)] overflow-y-auto p-5 space-y-5 safe-top safe-bottom">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-[var(--text)]">Note details</h2>
                <button
                  type="button"
                  onClick={() => setPanelOpen(false)}
                  aria-label="Close details panel"
                  className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Diary selector */}
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Diary
                </label>
                <select
                  value={note.diaryId ?? ""}
                  onChange={(e) =>
                    patchMeta({ diaryId: e.target.value || null }, "Diary updated")
                  }
                  className="w-full h-9 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                >
                  <option value="">No diary</option>
                  {diaries.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Entry date */}
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Entry date
                </label>
                <input
                  type="date"
                  value={note.entryDate}
                  onChange={(e) =>
                    e.target.value && patchMeta({ entryDate: e.target.value }, "Date updated")
                  }
                  className="w-full h-9 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {/* Mood */}
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                  Mood
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {MOOD_OPTIONS.map((m) => {
                    const active = note.mood === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => patchMeta({ mood: active ? null : m.id })}
                        title={m.label}
                        className={`flex flex-col items-center justify-center py-1.5 rounded-xl border text-[11px] transition cursor-pointer ${
                          active
                            ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]"
                            : "border-[var(--border)] text-[var(--text-secondary)] hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        <span className="text-base leading-none">{m.emoji}</span>
                        <span className="mt-1 truncate max-w-full px-1">{m.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Color label */}
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
                  Note color
                </label>
                <div className="flex flex-wrap items-center gap-2">
                  {NOTE_COLORS.map((c) => {
                    const active = (note.color ?? "none") === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        title={c.label}
                        aria-label={`Color ${c.label}`}
                        onClick={() => patchMeta({ color: c.id === "none" ? null : c.id })}
                        className={`w-7 h-7 rounded-full border transition cursor-pointer ${active
                            ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--surface)]"
                            : "border-[var(--border-strong)]"
                          }`}
                        style={{
                          backgroundColor: c.id === "none" ? "var(--surface-subtle)" : c.swatch,
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                  Tags
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {note.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[var(--surface-subtle)] text-xs text-[var(--text)]"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <form onSubmit={handleAddTag} className="flex gap-1.5">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tag…"
                    maxLength={32}
                    className="flex-1 min-w-0 h-8 px-2.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-xs text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
                  />
                  <button
                    type="submit"
                    aria-label="Add tag"
                    className="h-8 px-2.5 rounded-lg bg-[var(--surface-subtle)] hover:bg-[var(--surface-hover)] text-[var(--text)] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </form>
              </div>

              {/* Counts & Timestamps */}
              <div className="pt-3 border-t border-[var(--border)] space-y-1.5 text-xs text-[var(--text-secondary)]">
                <div className="flex justify-between">
                  <span>Words</span>
                  <span className="tabular-nums text-[var(--text)]">{wordCount}</span>
                </div>
                <div className="flex justify-between">
                  <span>Reading time</span>
                  <span className="tabular-nums text-[var(--text)]">
                    {wordCount === 0 ? "—" : `~${Math.max(1, Math.ceil(wordCount / 200))} min`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Characters</span>
                  <span className="tabular-nums text-[var(--text)]">{charCount}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Created</span>
                  <span className="text-right text-[var(--text)]">
                    {formatFullTimestamp(note.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span>Last edited</span>
                  <span className="text-right text-[var(--text)]">
                    {formatFullTimestamp(note.updatedAt)}
                  </span>
                </div>
              </div>

              {/* Version History */}
              <div className="pt-3 border-t border-[var(--border)] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[var(--text-secondary)] inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    Version history
                  </span>
                  {!note.isTrashed && (
                    <button
                      type="button"
                      onClick={async () => {
                        if (dirtyRef.current || activeSavePromiseRef.current) {
                          await flushSave();
                        }
                        const r = await fetch(`/api/notes/${note.id}/versions`, {
                          method: "POST",
                        });
                        if (r.ok) {
                          const d = await r.json();
                          setVersions((prev) => [d.version, ...prev.slice(0, 24)]);
                          toast("Snapshot saved");
                        }
                      }}
                      className="text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      Save snapshot
                    </button>
                  )}
                </div>
                {loadingVersions ? (
                  <p className="text-[11px] text-[var(--text-muted)]">Loading…</p>
                ) : versions.length === 0 ? (
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Snapshots save automatically every 10 minutes as you edit.
                  </p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {versions.slice(0, 8).map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-[11px]"
                      >
                        <div className="min-w-0">
                          <div className="text-[var(--text)] truncate">
                            {formatFullTimestamp(v.createdAt)}
                          </div>
                          <div className="text-[var(--text-muted)] tabular-nums">
                            {v.wordCount} words
                          </div>
                        </div>
                        {!note.isTrashed && (
                          <button
                            type="button"
                            onClick={async () => {
                              const r = await fetch(
                                `/api/notes/${note.id}/versions/${v.id}/restore`,
                                { method: "POST" }
                              );
                              if (r.ok) {
                                const { note: restored } = await r.json();
                                setNote(restored);
                                setTitle(restored.title);
                                titleRef.current = restored.title;
                                editor?.commands.setContent(restored.contentHtml || "<p></p>");
                                setWordCount(restored.wordCount);
                                setCharCount(restored.charCount);
                                toast("Version restored");
                              } else {
                                toast("Could not restore version.", "error");
                              }
                            }}
                            className="text-[var(--accent)] font-medium hover:underline cursor-pointer shrink-0"
                          >
                            Restore
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-[var(--border)] space-y-1">
                {!note.isTrashed && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="hidden"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        e.target.value = "";
                        if (!file) return;
                        setUploadingImage(true);
                        try {
                          const fd = new FormData();
                          fd.append("noteId", note.id);
                          fd.append("file", file);
                          const res = await fetch("/api/attachments", { method: "POST", body: fd });
                          const data = await res.json().catch(() => ({}));
                          if (!res.ok) {
                            toast(data.error || "Could not upload image.", "error");
                            return;
                          }
                          setAttachments((prev) => [data.attachment, ...prev]);
                          toast("Image attached");
                        } finally {
                          setUploadingImage(false);
                        }
                      }}
                    />
                    <PanelBtn
                      icon={ImagePlus}
                      label={
                        uploadingImage
                          ? "Uploading image…"
                          : storageConfigured
                          ? "Attach image"
                          : "Attach image (configure Supabase Storage)"
                      }
                      onClick={() => {
                        if (!storageConfigured) {
                          toast(
                            "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to enable image uploads.",
                            "info"
                          );
                          return;
                        }
                        fileInputRef.current?.click();
                      }}
                    />
                  </>
                )}
                <PanelBtn icon={Copy} label="Copy note text" onClick={handleCopyNote} />
                <PanelBtn icon={Files} label="Duplicate note" onClick={handleDuplicate} />
                <PanelBtn
                  icon={Download}
                  label="Export as Markdown (.md)"
                  onClick={() => handleExport("md")}
                />
                <PanelBtn
                  icon={Download}
                  label="Export as Text (.txt)"
                  onClick={() => handleExport("txt")}
                />
                <PanelBtn
                  icon={Download}
                  label="Export as HTML (.html)"
                  onClick={() => handleExport("html")}
                />
                <PanelBtn
                  icon={Printer}
                  label="Export / Print as PDF"
                  onClick={() => {
                    const win = window.open("", "_blank", "width=820,height=900");
                    if (!win) {
                      toast("Allow pop-ups to export PDF.", "error");
                      return;
                    }
                    const safeTitle = escapeHtml(title.trim() || "Untitled");
                    const html = editor?.getHTML() ?? note.contentHtml;
                    win.document.write(
                      `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style>body{font-family:Inter,system-ui,sans-serif;max-width:720px;margin:48px auto;padding:0 24px;color:#202124;line-height:1.7}h1{font-size:28px;margin-bottom:8px}h2{font-size:20px;margin-top:24px}p.meta{color:#777E87;font-size:12px;margin-bottom:28px}blockquote{border-left:3px solid #5B67E8;padding-left:14px;color:#555}ul[data-type="taskList"]{list-style:none;padding-left:0}hr{border:none;border-top:1px solid #E9EBF0;margin:24px 0}@media print{body{margin:24px auto}}</style></head><body><h1>${safeTitle}</h1><p class="meta">${escapeHtml(note.entryDate)}${note.diaryName ? " · " + escapeHtml(note.diaryName) : ""}</p>${html}</body></html>`
                    );
                    win.document.close();
                    win.focus();
                    setTimeout(() => win.print(), 250);
                  }}
                />
                <div className="my-2 border-t border-[var(--border)]" />
                <PanelBtn
                  icon={note.isArchived ? ArchiveRestore : Archive}
                  label={note.isArchived ? "Restore from archive" : "Archive note"}
                  onClick={async () => {
                    if (dirtyRef.current || activeSavePromiseRef.current) {
                      await flushSave();
                    }
                    await patchMeta(
                      { isArchived: !note.isArchived },
                      note.isArchived ? "Restored from archive" : "Note archived"
                    );
                  }}
                />
                {!note.isTrashed ? (
                  <PanelBtn
                    icon={Trash2}
                    label="Move to trash"
                    danger
                    onClick={async () => {
                      if (dirtyRef.current || activeSavePromiseRef.current) {
                        await flushSave();
                      }
                      await patchMeta({ isTrashed: true }, "Moved to trash");
                      router.replace("/dashboard");
                      router.refresh();
                    }}
                  />
                ) : (
                  <PanelBtn
                    icon={Trash2}
                    label="Delete permanently"
                    danger
                    onClick={() => setDeleteOpen(true)}
                  />
                )}
              </div>
            </aside>
          </>
        )}
      </div>

      {/* Floating Slash Command Menu */}
      {slashMenu.open && slashCommands.length > 0 && (
        <div
          style={{ top: slashMenu.top, left: Math.max(12, slashMenu.left) }}
          className="fixed z-50 w-56 rounded-xl bg-[var(--surface)] border border-[var(--border)] shadow-xl p-1.5 space-y-0.5 no-print"
          role="listbox"
          aria-label="Insert block"
        >
          {slashCommands.map((cmd, idx) => {
            const Icon = cmd.icon;
            const active = idx === Math.min(slashMenu.index, slashCommands.length - 1);
            return (
              <button
                key={cmd.id}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  executeSlashCommand(idx);
                }}
                onMouseEnter={() => setSlashMenu((prev) => ({ ...prev, index: idx }))}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs transition cursor-pointer ${
                  active
                    ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                    : "text-[var(--text)] hover:bg-[var(--surface-hover)]"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-medium">{cmd.label}</span>
                  <span className="block text-[10px] text-[var(--text-muted)] truncate">
                    {cmd.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Inline Link Dialog */}
      {linkDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/40"
          onClick={() => setLinkDialogOpen(false)}
        >
          <form
            onSubmit={applyLink}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-sm rounded-t-2xl sm:rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-5 space-y-3 shadow-xl safe-bottom"
          >
            <h3 className="text-sm font-semibold text-[var(--text)]">Insert or edit link</h3>
            <input
              type="text"
              autoFocus
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full h-10 px-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:border-[var(--accent)]"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setLinkDialogOpen(false)}
                className="h-9 px-3.5 rounded-xl border border-[var(--border)] text-sm text-[var(--text)]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-3.5 rounded-xl bg-[var(--accent)] text-white text-sm font-medium"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={deleteOpen}
        title="Delete note permanently?"
        description="This action cannot be undone. This note will be removed forever."
        confirmLabel="Delete forever"
        destructive
        loading={busyDelete}
        onConfirm={handleDeleteForever}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}

function ToolBtn({
  active,
  disabled,
  title,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${active
          ? "bg-[var(--accent-soft)] text-[var(--accent)]"
          : "text-[var(--text-secondary)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
        }`}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <span className="w-px h-4 bg-[var(--border)] mx-1 shrink-0" aria-hidden="true" />;
}

function PanelBtn({
  icon: Icon,
  label,
  danger,
  onClick,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  danger?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition cursor-pointer ${danger
          ? "text-[var(--danger)] hover:bg-[var(--danger-soft)]"
          : "text-[var(--text)] hover:bg-[var(--surface-hover)]"
        }`}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </button>
  );
}
