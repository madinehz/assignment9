import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import * as store from './booksStore.js';
import { parseId, validateBook, validatePatch, validateListQuery } from './validate.js';

const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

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

function duplicateBook(res, book) {
  return res
    .status(409)
    .json({ error: `A book titled "${book.title}" by "${book.author}" already exists` });
}

app.get('/api/books', async (req, res) => {
  const { error, options } = validateListQuery(req.query);
  if (error) {
    return res.status(400).json({ error });
  }
  const result = await store.listBooks(options);
  res.json(result);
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

app.post('/api/books', async (req, res) => {
  const { error, book } = validateBook(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  if (await store.isDuplicate(book.title, book.author)) {
    return duplicateBook(res, book);
  }
  const created = await store.addBook(book);
  res.status(201).location(`/api/books/${created.id}`).json(created);
});

app.put('/api/books/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const existing = await store.getBookById(id);
  if (!existing) {
    return notFoundBook(res, id);
  }

  const { error, book } = validateBook(req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  if (await store.isDuplicate(book.title, book.author, id)) {
    return duplicateBook(res, book);
  }
  const updated = await store.replaceBook(id, book);
  res.json(updated);
});

app.patch('/api/books/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const existing = await store.getBookById(id);
  if (!existing) {
    return notFoundBook(res, id);
  }

  const { error, book } = validatePatch(existing, req.body);
  if (error) {
    return res.status(400).json({ error });
  }
  if (await store.isDuplicate(book.title, book.author, id)) {
    return duplicateBook(res, book);
  }
  const updated = await store.replaceBook(id, book);
  res.json(updated);
});

app.delete('/api/books/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const existing = await store.getBookById(id);
  if (!existing) {
    return notFoundBook(res, id);
  }
  await store.deleteBook(id);
  res.status(204).end();
});

app.get('/api/stats', async (req, res) => {
  const stats = await store.getStats();
  res.json(stats);
});

app.get('/api/crash', async () => {
  throw new Error('Deliberate crash to test the error middleware');
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }

  console.error(err);

  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: 'Something went wrong' });
});

try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
  console.log('Connected to MongoDB');
} catch (err) {
  console.error(`Could not connect to MongoDB: ${err.message}`);
  console.error('Is the database running? Try: docker compose up -d');
  process.exit(1);
}

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`API listening on http://localhost:${PORT}`);
  console.log(`CORS allowed origin: ${CLIENT_ORIGIN}`);
});