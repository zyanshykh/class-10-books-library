# 📚 Books Library

A simple full-stack books manager built with **Next.js**, **TypeScript**, **Tailwind CSS** and **Supabase**. Add books with a cover image, edit them, search through your collection and delete what you no longer need. Everything is saved in a real database, so your books are still there after a refresh.

**Live demo:** https://class-10-books-library.vercel.app

## Features

- Add, edit and delete books (title, author, cover image)
- Cover from an image URL **or** upload a photo from your gallery (auto-compressed, stored in Supabase Storage)
- Search by title or author
- Validation for empty fields
- Placeholder cover when the image URL is empty or broken
- Confirmation before deleting
- Data stored in Supabase (PostgreSQL)
- Responsive layout that works on phones

## Tech stack

| Part | Tool |
| --- | --- |
| Framework | Next.js 15 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | Supabase (PostgreSQL) |
| Hosting | Vercel |

## How it works

```
Browser (app/page.tsx)  ->  /api/books (app/api/books/route.ts)  ->  Supabase `books` table
```

The page talks to a Next.js API route, and the API route talks to Supabase. The Supabase keys stay on the server side.

## Getting started

### 1. Clone and install

```bash
git clone https://github.com/zyanshykh/class-10-books-library
cd class-10-books-library
npm install
```

### 2. Create the database table

Open your Supabase project, go to **SQL Editor**, run [`supabase/books.sql`](supabase/books.sql) first, then [`supabase/storage.sql`](supabase/storage.sql) (creates the `book-covers` image bucket). Paste each file's contents and click **Run**.

### 3. Add environment variables

Create a `.env.local` file in the project root:

```bash
SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
SUPABASE_ANON_KEY=your-publishable-key
```

You can find both values in Supabase under **Project Settings -> API**.

### 4. Run the app

```bash
npm run dev
```

Open http://localhost:3000.

> **Termux / 32-bit ARM users:** the native Next.js compiler is not available. Run `npm install --no-save @next/swc-wasm-nodejs@15.1.4` and start the app with `npx next dev` (without `--turbopack`).

## Deploying to Vercel

1. Import the repository in Vercel.
2. Add `SUPABASE_URL` and `SUPABASE_ANON_KEY` under **Settings -> Environment Variables** (Production and Preview).
3. Deploy. The build fails if these variables are missing.

## Project structure

```
app/
  api/books/route.ts   REST endpoints (GET, POST, PUT, DELETE)
  api/upload/route.ts  Cover image upload to Supabase Storage
  page.tsx             Books UI
  layout.tsx           Root layout and page metadata
components/ui/         shadcn/ui components
lib/supabase.ts        Supabase client
public/placeholder.svg Fallback cover image
supabase/books.sql     Database schema and seed data
supabase/storage.sql   Image storage bucket and policies
```

## Security note

The current database policies allow anyone to read and write books, because the app has no login yet. That is fine for a learning project. Before using it with real users, add Supabase Auth and restrict write access to signed-in users.

## Ideas for next steps

- User login with Supabase Auth
- Book categories and reading status
- Pagination for large libraries
