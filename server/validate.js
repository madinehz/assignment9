export const GENRES = ['fiction', 'non-fiction', 'science', 'history', 'fantasy', 'other'];

export function parseId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) ? id : null;
}