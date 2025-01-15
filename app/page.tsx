'use client'

import { useState, useEffect } from 'react'
import Image from 'next/image'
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

  useEffect(() => {
    fetchBooks()
  }, [])

  const fetchBooks = async () => {
    const response = await fetch('/api/books')
    const data = await response.json()
    setBooks(data)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (editingBook) {
      await updateBook()
    } else {
      await addBook()
    }
    setTitle('')
    setAuthor('')
    setImageUrl('')
    setEditingBook(null)
  }

  const addBook = async () => {
    const response = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author, imageUrl }),
    })
    const newBook = await response.json()
    setBooks([...books, newBook])
  }

  const updateBook = async () => {
    const response = await fetch('/api/books', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: editingBook?.id, title, author, imageUrl }),
    })
    const updatedBook = await response.json()
    setBooks(books.map(book => book.id === updatedBook.id ? updatedBook : book))
  }

  const deleteBook = async (id: string) => {
    await fetch(`/api/books?id=${id}`, { method: 'DELETE' })
    setBooks(books.filter(book => book.id !== id))
  }

  const startEditing = (book: Book) => {
    setEditingBook(book)
    setTitle(book.title)
    setAuthor(book.author)
    setImageUrl(book.imageUrl)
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
        <Button type="submit">{editingBook ? 'Update Book' : 'Add Book'}</Button>
      </form>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {books.map((book) => (
          <Card key={book.id} className="flex flex-col">
            <CardHeader>
              <CardTitle>{book.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow">
              <div className="aspect-[3/4] relative mb-2">
                <Image
                  src={book.imageUrl || "/placeholder.svg"}
                  alt={book.title}
                  fill
                  className="object-cover rounded-md"
                />
              </div>
              <p>Author: {book.author}</p>
            </CardContent>
            <CardFooter className="flex justify-between">
              <Button variant="outline" onClick={() => startEditing(book)}>Edit</Button>
              <Button variant="destructive" onClick={() => deleteBook(book.id)}>Delete</Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}

