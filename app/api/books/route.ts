
import { NextResponse } from 'next/server';

// This would typically be a database, but we'll use an in-memory store for this example
const books = [
  { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', imageUrl: '/assets/download.jpeg?height=200&width=150' },
  { id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee', imageUrl: '/assets/image.png?height=200&width=150' },
];

export async function GET() {
  return NextResponse.json(books);
}

export async function POST(request: Request) {
  const book = await request.json();
  book.id = String(books.length + 1);
  book.imageUrl = book.imageUrl || '/placeholder.svg?height=200&width=150'; 
  books.push(book);
  return NextResponse.json(book, { status: 201 });
}

export async function PUT(request: Request) {
  const book = await request.json();
  const index = books.findIndex((b) => b.id === book.id);
  if (index > -1) {
    books[index] = { ...books[index], ...book };
    return NextResponse.json(books[index]);
  }
  return NextResponse.json({ error: 'Book not found' }, { status: 404 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const index = books.findIndex((b) => b.id === id);
  if (index > -1) {
    books.splice(index, 1);
    return NextResponse.json({ message: 'Book deleted' });
  }
  return NextResponse.json({ error: 'Book not found' }, { status: 404 });
}

