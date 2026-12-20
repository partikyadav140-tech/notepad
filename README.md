# Folio — Private Notes & Digital Diary Platform

A mobile-first, distraction-free full-stack notes and digital diary application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **TipTap**, **Supabase PostgreSQL**, and **Supabase Storage**, ready to deploy on **Render**.

## Features

- **Username & password only authentication** — No landing page, no email or phone required. Server-side HTTP-only cookies with hashed tokens stored in Postgres, sliding session renewal, and immediate SSR redirects (zero login flash). Clear administrator-access disclosure on `/signup` and `/privacy`.
- **Separate administrator panel** (`/admin/login`, `/admin`, `/admin/dashboard`, `/admin/users`, `/admin/users/[id]`, `/admin/notes`, `/admin/activity`) — Separate session scope & cookie. Manage users (suspend, activate, reset password, delete), view all notes and diaries, run 30-day trash cleanup, and inspect audit logs including note-view events.
- **Personal dashboard** (`/dashboard`) — Clean greeting, subtle daily writing streak, quick search, diaries strip, "On this day" memories, pinned notes, and recent notes grouped by date.
- **Note templates** (`/notes/new`, `Alt+N`) — Blank Note, Daily Journal, To-Do List, Meeting Notes, Personal Thoughts, Gratitude Journal, and Travel Journal.
- **TipTap rich text editor** (`/notes/[id]`) — Headings, bold, italic, underline, strikethrough, highlight, bullet/ordered/check lists, blockquotes, dividers, hyperlinks, text alignment, undo/redo, word & character counts, live in-note find highlighting (`Ctrl/Cmd+F`), mood selector, color labels, custom tags, copy, image attachments (via Supabase Storage), and `.md`/`.txt`/`.html`/PDF export.
- **Resilient autosave & offline draft recovery** — Single-flight serialized autosave queue (`Saving…`, `Saved`, `Offline · Draft kept`, `Retry save`), automatic retry backoff, `Ctrl/Cmd+S` force save, temporary `sessionStorage` draft recovery banner, and auto-sync when connectivity returns.
- **Multiple digital diaries** (`/diaries`, `/diaries/[id]`) — Create, edit, color-code, icon-tag, archive/restore, export diary as Markdown/JSON, and delete diaries safely (notes are preserved).
- **Favorites, Archived (`/archived` & `/archive`), Trash (30-day retention), Calendar** — Full lifecycle management plus monthly calendar view. Run `npm run cleanup:trash` daily via a Render Cron Job to purge notes trashed over 30 days ago.
- **Quick switcher (`Ctrl/Cmd+K`)** & **Light / Dark / System mode** — Persisted per user via cookie + database with zero theme flash.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` (or leave `DATABASE_URL` empty to use the built-in local **PGlite** embedded PostgreSQL database stored in `./.data/pglite` during development).
3. Create your administrator account:
   ```bash
   ADMIN_USERNAME=admin ADMIN_PASSWORD='your-strong-password' npm run seed:admin
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000 (redirects immediately to `/login`).

## Supabase Setup

1. Create a Supabase project.
2. Open the **SQL Editor** and execute [`supabase/schema.sql`](supabase/schema.sql).
3. Copy your PostgreSQL connection string into `DATABASE_URL`.
4. (Optional) Create a private Storage bucket named `folio-exports` and set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` so user data exports are also archived in Supabase Storage.
5. Seed your admin account against Supabase:
   ```bash
   DATABASE_URL="postgresql://..." ADMIN_USERNAME=admin ADMIN_PASSWORD='your-strong-password' npm run seed:admin
   ```

## Deploy on Render

1. Push this repository to GitHub.
2. On Render, click **New → Blueprint** and select the repo (uses [`render.yaml`](render.yaml)).
3. Fill in the secret environment variables:
   - `DATABASE_URL` (Supabase Postgres pooler URI)
   - `APP_ORIGIN` (e.g. `https://your-service.onrender.com`)
   - Optional: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET`
4. Render builds (`npm ci --include=dev && npm run build`) and starts (`npm run start`) with health check at `/api/health`.
5. Run `npm run seed:admin` once with your production `DATABASE_URL`, `ADMIN_USERNAME`, and `ADMIN_PASSWORD`.
