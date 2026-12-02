// server.js
import express from 'express';
import cors from 'cors';

const PORT = process.env.PORT || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

const app = express();

// ---------- middleware (order matters) ----------

// 1) Small request logger, so we can see every request in the terminal
//    (including OPTIONS preflights and requests from a wrong origin).
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

// 2) CORS: only the client's exact origin is allowed (never '*').
app.use(cors({ origin: CLIENT_ORIGIN }));

// 3) JSON body parser: must be registered BEFORE the routes.
app.use(express.json());

// ---------- helpers ----------

// ---------- routes ----------

app.listen(PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`API listening on http://localhost:${PORT}`);
  console.log(`CORS allowed origin: ${CLIENT_ORIGIN}`);
});