'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

type ImageMode = 'url' | 'upload'

const MAX_DIMENSION = 900

// Shrinks a phone photo (often 4-8 MB) to a small JPEG before uploading.
async function compressImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_DIMENSION / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('compress failed'))),
      'image/jpeg',
      0.8
    )
  )
}

interface Book {
  id: string
  title: string
  author: string
  imageUrl: string
}

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([])
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [editingBook, setEditingBook] = useState<Book | null>(null)
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [imageMode, setImageMode] = useState<ImageMode>('url')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [fileInputKey, setFileInputKey] = useState(0)

  useEffect(() => {
    fetchBooks()
  }, [])

  const fetchBooks = async () => {
    try {
      const response = await fetch('/api/books')
      if (!response.ok) throw new Error()
      setBooks(await response.json())
    } catch {
      setError('Could not load books. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setTitle('')
    setAuthor('')
    setImageUrl('')
    setImageFile(null)
    setImageMode('url')
    setFileInputKey(k => k + 1)
    setEditingBook(null)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setError('')
    if (file && !file.type.startsWith('image/')) {
      setError('Please choose an image file.')
      setImageFile(null)
      setFileInputKey(k => k + 1)
      return
    }
    setImageFile(file)
  }

  // Returns the image URL to save: uploads the chosen file if needed.
  const resolveImageUrl = async (): Promise<string> => {
    if (imageMode === 'url') return imageUrl
    if (!imageFile) return imageUrl // keep the existing cover when editing
    const blob = await compressImage(imageFile)
    const formData = new FormData()
    formData.append('file', new File([blob], 'cover.jpg', { type: 'image/jpeg' }))
    const response = await fetch('/api/upload', { method: 'POST', body: formData })
    if (!response.ok) throw new Error()
    const { url } = await response.json()
    return url
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!title.trim() || !author.trim()) {
      setError('Title and Author cannot be empty.')
      return
    }
    setSaving(true)
    try {
      const finalImageUrl = await resolveImageUrl()
      if (editingBook) {
        await updateBook(finalImageUrl)
      } else {
        await addBook(finalImageUrl)
      }
      resetForm()
    } catch {
      setError('Something went wrong while saving. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const addBook = async (finalImageUrl: string) => {
    const response = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author, imageUrl: finalImageUrl }),
    })
    if (!response.ok) throw new Error()
    const newBook = await response.json()
    setBooks([...books, newBook])
  }

  const updateBook = async (finalImageUrl: string) => {
    const response = await fetch('/api/books', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingBook?.id, title, author, imageUrl: finalImageUrl }),
    })
    if (!response.ok) throw new Error()
    const updatedBook = await response.json()
    setBooks(books.map(book => book.id === updatedBook.id ? updatedBook : book))
  }

  const deleteBook = async (book: Book) => {
    if (!window.confirm(`Delete "${book.title}"? This cannot be undone.`)) return
    try {
      const response = await fetch(`/api/books?id=${book.id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error()
      setBooks(books.filter(b => b.id !== book.id))
    } catch {
      setError('Could not delete the book. Please try again.')
    }
  }

  const query = search.trim().toLowerCase()
  const visibleBooks = books.filter(
    b => b.title.toLowerCase().includes(query) || b.author.toLowerCase().includes(query)
  )

  const startEditing = (book: Book) => {
    setEditingBook(book)
    setTitle(book.title)
    setAuthor(book.author)
    setImageUrl(book.imageUrl)
    setImageMode('url')
    setImageFile(null)
    setFileInputKey(k => k + 1)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Books Library</h1>
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="flex flex-col gap-2 mb-2">
          <Input
            type="text"
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <Input
            type="text"
            placeholder="Author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            required
          />
          <div className="flex gap-2" role="group" aria-label="Cover image source">
            <Button
              type="button"
              variant={imageMode === 'url' ? 'default' : 'outline'}
              onClick={() => setImageMode('url')}
            >
              Image URL
            </Button>
            <Button
              type="button"
              variant={imageMode === 'upload' ? 'default' : 'outline'}
              onClick={() => setImageMode('upload')}
            >
              Upload photo
            </Button>
          </div>
          {imageMode === 'url' ? (
            <Input
              type="url"
              placeholder="Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          ) : (
            <div>
              <Input
                key={fileInputKey}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
              />
              {editingBook && !imageFile && imageUrl && (
                <p className="text-sm text-gray-500 mt-1">
                  Leave empty to keep the current cover.
                </p>
              )}
            </div>
          )}
        </div>
        {error && <p className="text-sm text-red-600 mb-2" role="alert">{error}</p>}
        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving...' : editingBook ? 'Update Book' : 'Add Book'}
          </Button>
          {editingBook && (
            <Button type="button" variant="outline" onClick={resetForm}>Cancel</Button>
          )}
        </div>
      </form>
      <Input
        type="search"
        placeholder="Search by title or author"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4"
      />
      {loading && <p className="text-gray-500">Loading books...</p>}
      {!loading && books.length > 0 && visibleBooks.length === 0 && (
        <p className="text-gray-500">No books match your search.</p>
      )}
      {!loading && books.length === 0 && (
        <p className="text-gray-500">No books yet. Add your first one above.</p>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {visibleBooks.map((book) => (
          <Card key={book.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{book.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="aspect-[3/4] relative mb-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={book.imageUrl || '/placeholder.svg'}
                  alt={book.title}
                  onError={(e) => {
                    const img = e.currentTarget
                    if (!img.src.endsWith('/placeholder.svg')) img.src = '/placeholder.svg'
                  }}
                  className="absolute inset-0 h-full w-full object-cover rounded-md"
                />
              </div>
              <p>Author: {book.author}</p>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={() => startEditing(book)}>Edit</Button>
              <Button variant="destructive" onClick={() => deleteBook(book)}>Delete</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}

