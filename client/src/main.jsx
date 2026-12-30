import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';

const API = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/$/, '');

function App() {
  const [books, setBooks] = useState([]);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  async function loadBooks() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch(API + '/books');
      if (!response.ok) throw new Error();
      setBooks(await response.json());
      setLoaded(true);
    } catch {
      setError('Could not load the books. Check the API connection and try again.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => { loadBooks(); }, []);

  async function addBook(event) {
    event.preventDefault();
    if (!title.trim() || !author.trim()) {
      setError('Enter both a title and an author.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch(API + '/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, author })
      });
      if (!response.ok) throw new Error();
      const book = await response.json();
      setBooks([book, ...books]);
      setTitle('');
      setAuthor('');
      setQuery('');
    } catch {
      setError('Could not save this book. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function removeBook(book) {
    if (!window.confirm('Remove “' + book.title + '” from the shelf?')) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(API + '/books/' + book._id, { method: 'DELETE' });
      if (!response.ok) throw new Error();
      setBooks(books.filter(item => item._id !== book._id));
    } catch {
      setError('Could not remove this book. Refresh the shelf and try again.');
    } finally {
      setBusy(false);
    }
  }

  const visible = books.filter(book =>
    (book.title + ' ' + book.author).toLowerCase().includes(query.trim().toLowerCase())
  );

  return <main>
    <header>
      <strong><svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
        <path d="M2 5 Q8 3 14 8 Q20 3 26 5 V23 Q20 21 14 25 Q8 21 2 23 Z M14 8 V25"
          fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
      </svg>Bookcase</strong>
      <span>CSE343 · LAB 10</span>
    </header>
    <section className="intro">
      <div><h1>Reading list</h1><p>A shared shelf for books worth reading.</p></div>
      <div className="stack" aria-hidden="true"><i/><i/><i/></div>
    </section>
    <form onSubmit={addBook}>
      <label>Book title<input required maxLength="150" placeholder="e.g. The Hobbit" value={title}
        onChange={e => setTitle(e.target.value)} /></label>
      <label>Author<input required maxLength="100" placeholder="e.g. J.R.R. Tolkien" value={author}
        onChange={e => setAuthor(e.target.value)} /></label>
      <button disabled={busy || !loaded}>＋ Add book</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <section aria-label="Collection">
      <div className="tools">
        <h2>Bookshelf {loaded && <small>{books.length}</small>}</h2>
        <input type="search" placeholder="Search title or author" aria-label="Search title or author"
          value={query} onChange={e => setQuery(e.target.value)} />
        <button type="button" className="light" disabled={busy} onClick={loadBooks}>Refresh</button>
      </div>
      {!loaded && busy && <p className="empty">Loading books…</p>}
      {loaded && !visible.length && <p className="empty">{books.length
        ? 'No books match your search.' : 'Your shelf is empty. Add a title and author above to get started.'}</p>}
      <ul>{visible.map(book => <li key={book._id}>
        <span className="cover" aria-hidden="true">{book.title[0]}</span>
        <div><h3>{book.title}</h3><p>{book.author}</p></div>
        <button type="button" className="remove" aria-label={'Remove ' + book.title}
          disabled={busy} onClick={() => removeBook(book)}>Remove</button>
      </li>)}</ul>
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
