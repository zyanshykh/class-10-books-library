-- Public bucket for book cover uploads (2 MB limit, JPG/PNG/WebP only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('book-covers', 'book-covers', true, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "book_covers_public_read" on storage.objects
  for select using (bucket_id = 'book-covers');

create policy "book_covers_public_upload" on storage.objects
  for insert with check (bucket_id = 'book-covers');
