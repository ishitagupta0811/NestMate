// components/common/EmptyState.jsx: shown when there is nothing to display.
import { SearchX } from 'lucide-react';

export default function EmptyState({ title, message, action }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <SearchX className="h-10 w-10 text-sage" />
      <h3 className="mt-3 font-display text-lg font-semibold">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-ink/60">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
