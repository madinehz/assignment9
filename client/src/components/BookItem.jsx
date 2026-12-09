export default function BookItem({ book }) {
  return (
    <li className={`book ${book.read ? 'is-read' : ''}`}>
      <div className="book-info">
        <strong>{book.title}</strong> by {book.author} ({book.year})
        <span className="genre">{book.genre}</span>
      </div>
      <div className="book-actions">
        {book.read ? 'Read' : 'Unread'} | Rating: {book.rating ?? '-'}
      </div>
    </li>
  );
}