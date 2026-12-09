const DELAY_MS = 50;

function delay(ms = DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function freezeBook(book) {
  return Object.freeze({ ...book });
}

const seedBooks = [
  { id: 1, title: 'The Hobbit', author: 'J.R.R. Tolkien', year: 1937, genre: 'fantasy', read: true, rating: 5 },
  { id: 2, title: '1984', author: 'George Orwell', year: 1949, genre: 'fiction', read: true, rating: 4 },
  { id: 3, title: 'A Brief History of Time', author: 'Stephen Hawking', year: 1988, genre: 'science', read: true, rating: 4 },
  { id: 4, title: 'Sapiens', author: 'Yuval Noah Harari', year: 2011, genre: 'history', read: false, rating: null },
  { id: 5, title: 'The Name of the Wind', author: 'Patrick Rothfuss', year: 2007, genre: 'fantasy', read: false, rating: null },
  { id: 6, title: 'Atomic Habits', author: 'James Clear', year: 2018, genre: 'non-fiction', read: true, rating: 3 },
  { id: 7, title: 'Cosmos', author: 'Carl Sagan', year: 1980, genre: 'science', read: false, rating: null },
];

let books = Object.freeze(seedBooks.map(freezeBook));
let nextId = books.length + 1;

export async function getAllBooks() {
  await delay();
  return books;
}

export async function getBookById(id) {
  await delay();
  return books.find((book) => book.id === id) ?? null;
}

export async function isDuplicate(title, author, exceptId = null) {
  await delay();
  const t = title.toLowerCase();
  const a = author.toLowerCase();
  return books.some(
    (book) => book.id !== exceptId && book.title.toLowerCase() === t && book.author.toLowerCase() === a,
  );
}

export async function addBook(data) {
  await delay();
  const book = freezeBook({ id: nextId, ...data });
  nextId += 1;
  books = Object.freeze([...books, book]);
  return book;
}

export async function replaceBook(id, data) {
  await delay();
  const updated = freezeBook({ id, ...data });
  books = Object.freeze(books.map((book) => (book.id === id ? updated : book)));
  return updated;
}

export async function deleteBook(id) {
  await delay();
  books = Object.freeze(books.filter((book) => book.id !== id));
}

export async function getStats() {
  await delay();
  const total = books.length;
  const read = books.filter((book) => book.read).length;
  const rated = books.filter((book) => book.rating !== null);

  const averageRating =
    rated.length === 0
      ? null
      : Math.round((rated.reduce((sum, book) => sum + book.rating, 0) / rated.length) * 10) / 10;

  const byGenre = books.reduce(
    (counts, book) => ({ ...counts, [book.genre]: (counts[book.genre] ?? 0) + 1 }),
    {},
  );

  return { total, read, unread: total - read, averageRating, byGenre };
}

function compareBooks(a, b, sort, direction) {
  if (sort === 'rating') {
    if (a.rating === null && b.rating === null) return a.id - b.id;
    if (a.rating === null) return 1;
    if (b.rating === null) return -1;
    return (a.rating - b.rating) * direction || a.id - b.id;
  }
  if (sort === 'title' || sort === 'author') {
    const result = a[sort].localeCompare(b[sort], undefined, { sensitivity: 'base' });
    return result * direction || a.id - b.id;
  }
  if (sort === 'year') {
    return (a.year - b.year) * direction || a.id - b.id;
  }
  return (a.id - b.id) * direction;
}

export async function listBooks(options) {
  await delay();
  const { genre, read, q, sort, order, limit, page } = options;

  const filtered = books.filter((book) => {
    if (genre !== undefined && book.genre !== genre) return false;
    if (read !== undefined && book.read !== read) return false;
    if (q !== undefined) {
      const text = q.toLowerCase();
      const inTitle = book.title.toLowerCase().includes(text);
      const inAuthor = book.author.toLowerCase().includes(text);
      if (!inTitle && !inAuthor) return false;
    }
    return true;
  });

  const direction = order === 'desc' ? -1 : 1;
  const sorted = [...filtered].sort((a, b) => compareBooks(a, b, sort, direction));

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;

  return {
    books: sorted.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages,
  };
}