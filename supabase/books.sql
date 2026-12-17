create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.books enable row level security;

create policy "books_public_read" on public.books for select using (true);
create policy "books_public_insert" on public.books for insert with check (true);
create policy "books_public_update" on public.books for update using (true) with check (true);
create policy "books_public_delete" on public.books for delete using (true);

insert into public.books (title, author, image_url) values
  ('The Great Gatsby', 'F. Scott Fitzgerald', '/assets/download.jpeg'),
  ('To Kill a Mockingbird', 'Harper Lee', '/assets/image.png');
