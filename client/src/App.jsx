import { useEffect, useState } from 'react';
import { getBooks, getStats } from './api/books.js';
import BookFilters from './components/BookFilters.jsx';
import BookList from './components/BookList.jsx';
import StatsPanel from './components/StatsPanel.jsx';

const INITIAL_FILTERS = { q: '', genre: '', read: '', sort: '', order: 'asc' };

export default function App() {
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState(null);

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
  }, [filters]);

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
  }, []);

  function handleFilterChange(name, value) {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setLoading(true);
  }

  return (
    <main className="app">
      <h1>Reading List</h1>
      <StatsPanel stats={stats} error={statsError} />
      <BookFilters filters={filters} onChange={handleFilterChange} />
      <BookList books={books} loading={loading} error={error} />
    </main>
  );
}