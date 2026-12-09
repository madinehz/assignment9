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
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 290
ETag: W/"122-nSJNRE/sDuKaPEzwl4hF7SQwLWU"
Date: Wed, 09 Dec 2026 22:30:21 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"books":[{"id":5,"title":"The Name of the Wind","author":"Patrick Rothfuss","year":2007,"genre":"fantasy","read":false,"rating":null},{"id":1,"title":"The Hobbit","author":"J.R.R. Tolkien","year":1937,"genre":"fantasy","read":true,"rating":5}],"total":2,"page":1,"limit":50,"totalPages":1}
```

### 4.2 200 – one book
```
$ curl --include http://localhost:3000/api/books/2
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 101
ETag: W/"65-sJIR+FkFOOo7HskNYhvHmhbuIqo"
Date: Wed, 09 Dec 2026 22:30:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":2,"title":"1984","author":"George Orwell","year":1949,"genre":"fiction","read":true,"rating":4}
```

### 4.3 201 – create (Location header)
```
$ curl --include -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fiction"}'
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Location: /api/books/8
Content-Type: application/json; charset=utf-8
Content-Length: 105
ETag: W/"69-bRUU6L2nZZm/3RjqXh8F4RLTPHI"
Date: Wed, 09 Dec 2026 22:30:42 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":8,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fiction","read":false,"rating":null}
```

### 4.4 400 – invalid body
```
$ curl --include -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"","author":"X","year":3000,"genre":"poetry"}'
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 192
ETag: W/"c0-FLHdv0tEtKwGxqsQTIDs6eBwMA0"
Date: Wed, 09 Dec 2026 22:31:03 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"title must be 1 to 100 characters long (after trimming); year must be an integer between 1000 and 2026; genre must be one of: fiction, non-fiction, science, history, fantasy, other"}
```

### 4.5 400 – repeated query parameter
```
$ curl --include "http://localhost:3000/api/books?genre=fiction&genre=history"
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 58
ETag: W/"3a-6mT0mDMdSpAfOdjXJoHaV9ooo4w"
Date: Wed, 09 Dec 2026 22:31:13 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Query parameter \"genre\" must not be repeated"}
```

### 4.6 404 – missing book
```
$ curl --include http://localhost:3000/api/books/999
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 38
ETag: W/"26-NCNuNg8Bq8kpSh64K6XedJL3BrE"
Date: Wed, 09 Dec 2026 22:31:24 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book with id 999 not found"}
```

### 4.7 409 – duplicate
```
$ curl --include -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"dune","author":"frank herbert","year":1965,"genre":"fiction"}'
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 70
ETag: W/"46-sH1m2DTrrPP/6Sbd/T/JACjoxO0"
Date: Wed, 09 Dec 2026 22:31:34 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"A book titled \"dune\" by \"frank herbert\" already exists"}
```

### 4.8 PUT and PATCH on the same book
```
$ curl --include -X PUT http://localhost:3000/api/books/8 -H "Content-Type: application/json" -d '{"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fiction","read":true,"rating":5}'
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 101
ETag: W/"65-J5DQCHlXXFFR8UMn+unZ2GqX4xQ"
Date: Wed, 09 Dec 2026 22:31:44 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":8,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fiction","read":true,"rating":5}

$ curl --include -X PATCH http://localhost:3000/api/books/8 -H "Content-Type: application/json" -d '{"rating":3}'
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 101
ETag: W/"65-NoN7AWbbYSIz+L8k6AegT+qFlFE"
Date: Wed, 09 Dec 2026 22:31:56 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"id":8,"title":"Dune","author":"Frank Herbert","year":1965,"genre":"fiction","read":true,"rating":3}

$ curl --include -X PUT http://localhost:3000/api/books/8 -H "Content-Type: application/json" -d '{"rating":3}'
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 258
ETag: W/"102-u+7jvNvDPBzeNKu5hXXqsbzEXPU"
Date: Wed, 09 Dec 2026 22:32:07 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"title is required and must be a string; author is required and must be a string; year must be an integer between 1000 and 2026; genre must be one of: fiction, non-fiction, science, history, fantasy, other; rating is only allowed when read is true"}
```

PATCH with only `{"rating":3}` changed just the rating (from 5 to 3) and kept the other fields. PUT with the same body returned 400, because PUT replaces the whole book, so it needs all the fields (title, author, year, genre).

### 4.9 204 delete, then 404 for the same delete
```
$ curl --include -X DELETE http://localhost:3000/api/books/8
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Date: Wed, 09 Dec 2026 22:32:18 GMT
Connection: keep-alive
Keep-Alive: timeout=5



$ curl --include -X DELETE http://localhost:3000/api/books/8
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 36
ETag: W/"24-h0UF16CcN9f8dKhBtZhZzRBAmEA"
Date: Wed, 09 Dec 2026 22:32:31 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Book with id 8 not found"}
```

### 4.10 GET /api/stats before and after a change
```
$ curl --include http://localhost:3000/api/stats      # before the POST in 4.3
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 125
ETag: W/"7d-sMUUmKTxAcu6WpBqCXhYRorvIXY"
Date: Wed, 09 Dec 2026 22:29:29 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":7,"read":4,"unread":3,"averageRating":4,"byGenre":{"fantasy":2,"fiction":1,"science":2,"history":1,"non-fiction":1}}


$ curl --include http://localhost:3000/api/stats      # after the POST in 4.3
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Content-Type: application/json; charset=utf-8
Content-Length: 125
ETag: W/"7d-+qOGirI776DSVzdsctvj5Hus6Ck"
Date: Wed, 09 Dec 2026 22:30:52 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":8,"read":4,"unread":4,"averageRating":4,"byGenre":{"fantasy":2,"fiction":2,"science":2,"history":1,"non-fiction":1}}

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