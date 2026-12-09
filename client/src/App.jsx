import { useEffect, useState } from 'react';
import { getBooks, getStats, createBook, replaceBook, patchBook, deleteBook } from './api/books.js';
import BookFilters from './components/BookFilters.jsx';
import BookList from './components/BookList.jsx';
import BookForm from './components/BookForm.jsx';
import StatsPanel from './components/StatsPanel.jsx';

const INITIAL_FILTERS = { q: '', genre: '', read: '', sort: '', order: 'asc' };

export default function App() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);
  const [statsKey, setStatsKey] = useState(0);

  const [editingBook, setEditingBook] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    getBooks(filters, controller.signal)
      .then((data) => {
        setBooks(data.books);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [filters, reloadKey]);

  useEffect(() => {
    const controller = new AbortController();

    getStats(controller.signal)
      .then((data) => {
        setStats(data);
        setStatsError(null);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setStatsError(err.message);
      });

    return () => controller.abort();
  }, [statsKey]);

  function refreshStats() {
    setStatsKey((key) => key + 1);
  }

  function handleFilterChange(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setLoading(true);
  }

  async function handleCreate(data) {
    await createBook(data);
    setReloadKey((key) => key + 1);
    refreshStats();
  }

  async function handleReplace(data) {
    const updated = await replaceBook(editingBook.id, data);
    setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
    setEditingBook(null);
    refreshStats();
  }

  async function handlePatch(id, changes) {
    setActionError(null);
    try {
      const updated = await patchBook(id, changes);
      setBooks((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
      refreshStats();
    } catch (err) {
      setActionError(err.message);
    }
  }

  async function handleDelete(id) {
    setActionError(null);
    try {
      await deleteBook(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
      if (editingBook?.id === id) setEditingBook(null);
      refreshStats();
    } catch (err) {
      setActionError(err.message);
    }
  }

  return (
    <main className="app">
      <h1>Reading List</h1>
      <StatsPanel stats={stats} error={statsError} />

      <BookForm
        key={editingBook ? `edit-${editingBook.id}` : 'new'}
        book={editingBook}
        onSubmit={editingBook ? handleReplace : handleCreate}
        onCancel={() => setEditingBook(null)}
      />

      <BookFilters filters={filters} onChange={handleFilterChange} />

      {actionError && (
        <p className="error">
          {actionError}{' '}
          <button type="button" onClick={() => setActionError(null)}>
            x
          </button>
        </p>
      )}

      <BookList
        books={books}
        loading={loading}
        error={error}
        onPatch={handlePatch}
        onDelete={handleDelete}
        onEdit={setEditingBook}
      />
    </main>
  );
}