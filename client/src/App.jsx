import { useEffect, useState } from 'react';
import { getBooks, getStats, createBook } from './api/books.js';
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

  return (
    <main className="app">
      <h1>Reading List</h1>
      <StatsPanel stats={stats} error={statsError} />
      <BookForm book={null} onSubmit={handleCreate} />
      <BookFilters filters={filters} onChange={handleFilterChange} />
      <BookList books={books} loading={loading} error={error} />
    </main>
  );
}