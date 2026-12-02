// booksStore.js
// The ONLY place that touches the stored data.
// Every function is async and never modifies the existing array or objects:
// we always build a new array / new object and replace the reference.

const DELAY_MS = 50;

// Simulates a slow data source (later this will be a real database).
function delay(ms = DELAY_MS) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Object.freeze makes any accidental in-place change throw an error
// (ES modules run in strict mode), which helps us catch mistakes early.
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

// ---------- read ----------

export async function getAllBooks() {
  await delay();
  return books;
}

export async function getBookById(id) {
  await delay();
  return books.find((book) => book.id === id) ?? null;
}