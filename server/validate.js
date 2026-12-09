export const GENRES = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

export function parseId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function checkText(value, field, errors) {
  if (typeof value !== 'string') {
    errors.push(`${field} is required and must be a string`);
    return;
  }
  const length = value.trim().length;
  if (length < 1 || length > 100) {
    errors.push(`${field} must be 1 to 100 characters long (after trimming)`);
  }
}

export function validateBook(body) {
  if (!isPlainObject(body)) {
    return {
      error: 'Request body must be a JSON object (send it with Content-Type: application/json)',
      book: null,
    };
  }

  const errors = [];
  const currentYear = new Date().getFullYear();

  checkText(body.title, 'title', errors);
  checkText(body.author, 'author', errors);

  if (!Number.isInteger(body.year) || body.year < 1000 || body.year > currentYear) {
    errors.push(`year must be an integer between 1000 and ${currentYear}`);
  }

  if (!GENRES.includes(body.genre)) {
    errors.push(`genre must be one of: ${GENRES.join(', ')}`);
  }

  const read = body.read === undefined ? false : body.read;
  if (typeof read !== 'boolean') {
    errors.push('read must be true or false');
  }

  const rating = body.rating === undefined ? null : body.rating;
  if (rating !== null) {
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      errors.push('rating must be an integer from 1 to 5, or null');
    } else if (read !== true) {
      errors.push('rating is only allowed when read is true');
    }
  }

  if (errors.length > 0) {
    return { error: errors.join('; '), book: null };
  }

  return {
    error: null,
    book: {
      title: body.title.trim(),
      author: body.author.trim(),
      year: body.year,
      genre: body.genre,
      read,
      rating,
    },
  };
}

const EDITABLE_FIELDS = ['title', 'author', 'year', 'genre', 'read', 'rating'];

export function validatePatch(existing, body) {
  if (!isPlainObject(body)) {
    return { error: 'Request body must be a JSON object (send it with Content-Type: application/json)', book: null };
  }

  const changes = Object.fromEntries(
    Object.entries(body).filter(([key]) => EDITABLE_FIELDS.includes(key)),
  );

  if (Object.keys(changes).length === 0) {
    return { error: `PATCH body must contain at least one of: ${EDITABLE_FIELDS.join(', ')}`, book: null };
  }

  return validateBook({ ...existing, ...changes });
}

const SORT_FIELDS = ['title', 'author', 'year', 'rating'];
const ORDERS = ['asc', 'desc'];

export function validateListQuery(query) {
  const known = ['genre', 'read', 'q', 'sort', 'order', 'limit', 'page'];

  for (const key of known) {
    if (Array.isArray(query[key])) {
      return { error: `Query parameter "${key}" must not be repeated`, options: null };
    }
  }

  const options = { order: 'asc', limit: 50, page: 1 };

  if (query.genre !== undefined) {
    if (!GENRES.includes(query.genre)) {
      return { error: `genre must be one of: ${GENRES.join(', ')}`, options: null };
    }
    options.genre = query.genre;
  }

  if (query.read !== undefined) {
    if (query.read !== 'true' && query.read !== 'false') {
      return { error: 'read must be "true" or "false"', options: null };
    }
    options.read = query.read === 'true';
  }

  if (query.q !== undefined) {
    if (typeof query.q !== 'string' || query.q.length > 100) {
      return { error: 'q must be a text of at most 100 characters', options: null };
    }
    const q = query.q.trim();
    if (q !== '') options.q = q;
  }

  if (query.sort !== undefined) {
    if (!SORT_FIELDS.includes(query.sort)) {
      return { error: `sort must be one of: ${SORT_FIELDS.join(', ')}`, options: null };
    }
    options.sort = query.sort;
  }

  if (query.order !== undefined) {
    if (!ORDERS.includes(query.order)) {
      return { error: 'order must be "asc" or "desc"', options: null };
    }
    options.order = query.order;
  }

  if (query.limit !== undefined) {
    const limit = parseId(query.limit);
    if (limit === null || limit > 50) {
      return { error: 'limit must be an integer from 1 to 50', options: null };
    }
    options.limit = limit;
  }

  if (query.page !== undefined) {
    const page = parseId(query.page);
    if (page === null) {
      return { error: 'page must be a positive integer', options: null };
    }
    options.page = page;
  }

  return { error: null, options };
}