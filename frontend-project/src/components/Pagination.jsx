import { HiChevronLeft, HiChevronRight } from 'react-icons/hi';

export default function Pagination({ page, pages, onPageChange }) {
  if (pages <= 1) return null;

  const getPages = () => {
    const items = [];
    for (let i = 1; i <= pages; i++) {
      items.push(i);
    }
    return items;
  };

  return (
    <div className="flex items-center justify-center gap-2 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex items-center gap-1 px-3 py-2 text-sm rounded-md glass-dark text-white/70 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <HiChevronLeft />
      </button>
      {getPages().map((p) => (
        <button
          key={p}
          onClick={() => onPageChange(p)}
          className={`w-10 h-10 rounded-md text-sm font-medium transition-all ${
            p === page
              ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/30'
              : 'glass-dark text-white/70 hover:text-white hover:bg-purple-600/40'
          }`}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= pages}
        className="flex items-center gap-1 px-3 py-2 text-sm rounded-md glass-dark text-white/70 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
      >
        <HiChevronRight />
      </button>
    </div>
  );
}
