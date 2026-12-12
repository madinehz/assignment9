import mongoose from 'mongoose';
import Author from './models/Author.js';
import Book from './models/Book.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

const authors = [
  { name: 'J.R.R. Tolkien', born: 1892 },
  { name: 'George Orwell', born: 1903 },
  { name: 'Yuval Noah Harari', born: 1976 },
  { name: 'Carl Sagan', born: 1934 },
  { name: 'Frank Herbert', born: 1920 },
];

const books = [
  { title: 'The Hobbit', author: 'J.R.R. Tolkien', year: 1937, genre: 'fantasy', read: true, rating: 5, tags: ['classic', 'adventure'] },
  { title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', year: 1954, genre: 'fantasy', read: false },
  { title: '1984', author: 'George Orwell', year: 1949, genre: 'fiction', read: true, rating: 4, tags: ['dystopia', 'classic'] },
  { title: 'Animal Farm', author: 'George Orwell', year: 1945, genre: 'fiction', read: true },
  { title: 'Sapiens', author: 'Yuval Noah Harari', year: 2011, genre: 'history', read: false, tags: ['humanity'] },
  { title: 'Homo Deus', author: 'Yuval Noah Harari', year: 2015, genre: 'history', read: false },
  { title: 'Cosmos', author: 'Carl Sagan', year: 1980, genre: 'science', read: true, rating: 4, tags: ['space', 'astronomy'] },
  { title: 'Pale Blue Dot', author: 'Carl Sagan', year: 1994, genre: 'science', read: false },
  { title: 'Dune', author: 'Frank Herbert', year: 1965, genre: 'fiction', read: true, rating: 5, tags: ['space', 'classic'] },
];

async function seed() {
  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 3000 });
  await Promise.all([Author.init(), Book.init()]);

  await Book.deleteMany({});
  await Author.deleteMany({});

  const createdAuthors = await Author.insertMany(authors);
  const idByName = new Map(createdAuthors.map((author) => [author.name, author._id]));

  const createdBooks = await Book.insertMany(
    books.map((book) => ({ ...book, author: idByName.get(book.author) })),
  );

  console.log(`Seeded ${createdAuthors.length} authors and ${createdBooks.length} books.`);
}

try {
  await seed();
} catch (err) {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}