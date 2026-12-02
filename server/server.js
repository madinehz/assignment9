import express from 'express';
import cors from 'cors';
import * as store from './booksStore.js';
import { parseId } from './validate.js';

const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

app.use(cors({ origin: CLIENT_ORIGIN }));
app.use(express.json());

function readId(req, res) {
  const id = parseId(req.params.id);
  if (id === null) {
    res.status(400).json({ error: `Invalid id "${req.params.id}": id must be a positive integer` });
  }
  return id;
}

function notFoundBook(res, id) {
  return res.status(404).json({ error: `Book with id ${id} not found` });
}

app.get('/api/books', async (req, res) => {
  const books = await store.getAllBooks();
  res.json({ books, total: books.length });
});

app.get('/api/books/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const book = await store.getBookById(id);
  if (!book) {
    return notFoundBook(res, id);
  }
  res.json(book);
});

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`API listening on http://localhost:${PORT}`);
  console.log(`CORS allowed origin: ${CLIENT_ORIGIN}`);
});