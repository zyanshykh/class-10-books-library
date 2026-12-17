import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

// Database row -> shape the frontend uses
type Row = { id: string; title: string; author: string; image_url: string | null }
const toBook = (r: Row) => ({
  id: r.id,
  title: r.title,
  author: r.author,
  imageUrl: r.image_url ?? '',
})

const fail = (message: string, status = 500) =>
  NextResponse.json({ error: message }, { status })

export async function GET() {
  const { data, error } = await supabase
    .from('books')
    .select('id, title, author, image_url')
    .order('created_at', { ascending: true })
  if (error) return fail(error.message)
  return NextResponse.json((data as Row[]).map(toBook))
}

export async function POST(request: Request) {
  const { title, author, imageUrl } = await request.json()
  if (!title?.trim() || !author?.trim()) {
    return fail('Title and author are required', 400)
  }
  const { data, error } = await supabase
    .from('books')
    .insert({ title: title.trim(), author: author.trim(), image_url: imageUrl?.trim() || null })
    .select('id, title, author, image_url')
    .single()
  if (error) return fail(error.message)
  return NextResponse.json(toBook(data as Row), { status: 201 })
}

export async function PUT(request: Request) {
  const { id, title, author, imageUrl } = await request.json()
  if (!id) return fail('Book id is required', 400)
  if (!title?.trim() || !author?.trim()) {
    return fail('Title and author are required', 400)
  }
  const { data, error } = await supabase
    .from('books')
    .update({ title: title.trim(), author: author.trim(), image_url: imageUrl?.trim() || null })
    .eq('id', id)
    .select('id, title, author, image_url')
    .maybeSingle()
  if (error) return fail(error.message)
  if (!data) return fail('Book not found', 404)
  return NextResponse.json(toBook(data as Row))
}

export async function DELETE(request: Request) {
  const id = new URL(request.url).searchParams.get('id')
  if (!id) return fail('Book id is required', 400)
  const { error } = await supabase.from('books').delete().eq('id', id)
  if (error) return fail(error.message)
  return NextResponse.json({ message: 'Book deleted' })
}
