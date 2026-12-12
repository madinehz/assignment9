import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import Author from './models/Author.js';
import Book from './models/Book.js';

const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

const app = express();

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

app.use(cors({ origin: CLIENT_ORIGIN, exposedHeaders: ['X-Total-Count', 'Location'] }));
app.use(express.json());

const AUTHOR_FIELDS = ['name', 'born'];

function pick(body, fields) {
  const source = typeof body === 'object' && body !== null && !Array.isArray(body) ? body : {};
  return Object.fromEntries(Object.entries(source).filter(([key]) => fields.includes(key)));
}

function readId(req, res) {
  const { id } = req.params;
  if (!mongoose.isObjectIdOrHexString(id)) {
    res.status(400).json({ error: `Invalid id "${id}": it must be a 24-character hex ObjectId` });
    return null;
  }
  return id;
}

function notFound(res, what, id) {
  return res.status(404).json({ error: `${what} with id ${id} not found` });
}

function translateDbError(err) {
  if (err instanceof mongoose.Error.ValidationError) {
    const details = Object.values(err.errors).map((e) => e.message);
    return { status: 400, body: { error: 'Validation failed', details } };
  }
  if (err instanceof mongoose.Error.CastError) {
    return { status: 400, body: { error: `Invalid value "${err.value}" for ${err.path}` } };
  }
  if (err && err.code === 11000) {
    const fields = Object.keys(err.keyPattern ?? {});
    let message = 'This item already exists';
    if (fields.includes('title')) message = 'A book with this title by this author already exists';
    if (fields.includes('name')) message = 'An author with this name already exists';
    return { status: 409, body: { error: message } };
  }
  return null;
}

app.get('/api/authors', async (req, res) => {
  const authors = await Author.find().sort({ name: 1 }).collation({ locale: 'en' });
  res.json(authors);
});

app.get('/api/authors/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const author = await Author.findById(id);
  if (!author) {
    return notFound(res, 'Author', id);
  }
  res.json(author);
});

app.post('/api/authors', async (req, res) => {
  const author = new Author(pick(req.body, AUTHOR_FIELDS));
  await author.save();
  res.status(201).location(`/api/authors/${author.id}`).json(author);
});

app.patch('/api/authors/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const author = await Author.findById(id);
  if (!author) {
    return notFound(res, 'Author', id);
  }
  author.set(pick(req.body, AUTHOR_FIELDS));
  await author.save();
  res.json(author);
});

app.delete('/api/authors/:id', async (req, res) => {
  const id = readId(req, res);
  if (id === null) return;

  const author = await Author.findById(id);
  if (!author) {
    return notFound(res, 'Author', id);
  }

  const bookCount = await Book.countDocuments({ author: id });
  if (bookCount > 0) {
    return res.status(409).json({
      error: `Cannot delete author "${author.name}": they still have ${bookCount} book(s)`,
    });
  }

  await author.deleteOne();
  res.status(204).end();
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

  const translated = translateDbError(err);
  if (translated) {
    return res.status(translated.status).json(translated.body);
  }

  console.error(err);

  if (res.headersSent) {
    return next(err);
  }
  res.status(500).json({ error: 'Something went wrong' });
});

try {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
  await Promise.all([Author.init(), Book.init()]);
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