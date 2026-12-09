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