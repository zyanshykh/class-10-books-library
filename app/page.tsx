'use client'

import { useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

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
    setEditingBook(null)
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
      if (editingBook) {
        await updateBook()
      } else {
        await addBook()
      }
      resetForm()
    } catch {
      setError('Something went wrong while saving. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const addBook = async () => {
    const response = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author, imageUrl }),
    })
    if (!response.ok) throw new Error()
    const newBook = await response.json()
    setBooks([...books, newBook])
  }

  const updateBook = async () => {
    const response = await fetch('/api/books', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingBook?.id, title, author, imageUrl }),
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
          <Input
            type="url"
            placeholder="Image URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
          />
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

