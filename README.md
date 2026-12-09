# Assignment 9 – Reading List (Express 5 + React)

- **Student:** Madineh Zamani
- **Student ID:** 230408909
- **Course:** Web Programming – Fall 2026

A full-stack Reading List app: a REST API written with Node.js and Express 5 (data kept in memory)
and a React client built with Vite that uses it.

## 1. How to install and run

Requirements: Node.js (current LTS) and npm.

### Server (port 3000 by default)

```bash
cd server
npm install
npm run dev        # node --watch server.js  (restarts on file changes)
# or
npm start          # node server.js
```

Environment variables (optional):

| Variable        | Default                 | Meaning                                  |
| --------------- | ----------------------- | ---------------------------------------- |
| `PORT`          | `3000`                  | Port of the API                          |
| `CLIENT_ORIGIN` | `http://localhost:5173` | The only origin allowed by CORS          |

Example (macOS / Linux / Git Bash): `PORT=4000 CLIENT_ORIGIN=http://localhost:5173 npm run dev`
Example (Windows PowerShell): `$env:PORT=4000; npm run dev`

### Client (port 5173)

```bash
cd client
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev
```

| Variable       | Example                 | Meaning                     |
| -------------- | ----------------------- | --------------------------- |
| `VITE_API_URL` | `http://localhost:3000` | Base URL of the Express API |

Open http://localhost:5173 . The client talks to the API directly (no Vite proxy): the server sends the
CORS headers itself with the `cors` package.

## 2. File organization

```
assignment9/
├─ server/
│  ├─ server.js        Express app: middleware, routes, 404 fallback, error middleware
│  ├─ booksStore.js    In-memory data (async functions, immutable updates)
│  ├─ validate.js      Hand-written validation (id, book body, PATCH, query string)
│  ├─ package.json
│  └─ package-lock.json
├─ client/
│  ├─ src/
│  │  ├─ api/books.js          All fetch calls + shared request helper
│  │  ├─ components/
│  │  │  ├─ BookFilters.jsx     Search, genre, read, sort, order
│  │  │  ├─ BookForm.jsx        Add (POST) and edit (PUT) form
│  │  │  ├─ BookItem.jsx        One book: toggle read, rating (PATCH), edit, delete
│  │  │  ├─ BookList.jsx        Loading / error / empty states + list
│  │  │  ├─ StatsPanel.jsx      GET /api/stats
│  │  │  └─ genres.js
│  │  ├─ App.jsx
│  │  ├─ main.jsx
│  │  └─ index.css
│  ├─ .env.example
│  ├─ eslint.config.js
│  ├─ index.html
│  ├─ package.json
│  └─ vite.config.js        (no proxy)
├─ .gitignore
└─ README.md
```

## 3. API summary

| Method and path         | Success                    | Errors        |
| ----------------------- | -------------------------- | ------------- |
| `GET /api/books`        | 200                        | 400           |
| `GET /api/books/:id`    | 200                        | 400, 404      |
| `POST /api/books`       | 201 + `Location` header    | 400, 409      |
| `PUT /api/books/:id`    | 200                        | 400, 404, 409 |
| `PATCH /api/books/:id`  | 200                        | 400, 404, 409 |
| `DELETE /api/books/:id` | 204 (no body)              | 400, 404      |
| `GET /api/stats`        | 200                        | –             |

`GET /api/books` returns `{ books, total, page, limit, totalPages }` and accepts
`genre`, `read`, `q`, `sort` (title, author, year, rating), `order` (asc, desc), `limit` (1–50), `page`.

All errors have the shape `{ "error": "message" }`.

**Test route:** `GET /api/crash` deliberately throws inside an async handler to prove that the
error middleware answers `500 { "error": "Something went wrong" }` without a stack trace.
It is kept on purpose for grading.

## 4. Testing evidence (curl)

<!-- Paste the real output of each command (status line, headers and body). -->

### 4.1 200 – list with two query parameters
```
$ curl --include "http://localhost:3000/api/books?genre=fantasy&sort=title&order=desc"
PASTE OUTPUT HERE
```

### 4.2 200 – one book
```
$ curl --include http://localhost:3000/api/books/2
PASTE OUTPUT HERE
```

### 4.3 201 – create (Location header)
```
PASTE OUTPUT HERE
```

### 4.4 400 – invalid body
```
PASTE OUTPUT HERE
```

### 4.5 400 – repeated query parameter
```
PASTE OUTPUT HERE
```

### 4.6 404 – missing book
```
PASTE OUTPUT HERE
```

### 4.7 409 – duplicate
```
PASTE OUTPUT HERE
```

### 4.8 PUT and PATCH on the same book
```
PASTE OUTPUT HERE
```

### 4.9 204 delete, then 404 for the same delete
```
PASTE OUTPUT HERE
```

### 4.10 GET /api/stats before and after a change
```
PASTE OUTPUT HERE
```

### 4.11 Preflight (OPTIONS) in the browser Network tab

<!-- Screenshot (e.g. docs/preflight.png) or a written description of the OPTIONS request and its response headers. -->

## 5. Reasoning questions

<!-- Answer in your own words, 2–4 sentences each. Do the experiments for real. -->

1. **Parameters.**
2. **Body parsing (experiment).**
3. **One response (experiment).**
4. **PUT and PATCH.**
5. **CORS (experiment).**
6. **Validation.**
7. **State.**

## 6. Self-study notes

- **URLSearchParams:**
- **localeCompare:**
- **import.meta.env and the VITE_ prefix:**
- **Empty 204 response in Express 5:**
- **Cancelling fetch / AbortError:**

## 7. Challenges I faced

-