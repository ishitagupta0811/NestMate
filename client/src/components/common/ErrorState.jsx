// components/common/ErrorState.jsx: shown when loading failed, with a "Try again" button.
import { TriangleAlert } from 'lucide-react';

export default function ErrorState({ message, onRetry }) {
  return (
    <div className="card flex flex-col items-center px-6 py-14 text-center">
      <TriangleAlert className="h-10 w-10 text-primary" />
      <h3 className="mt-3 font-display text-lg font-semibold">Something went wrong</h3>
      <p className="mt-1 max-w-sm text-sm text-ink/60">{message}</p>
      {onRetry && (
        <button className="btn btn-outline mt-5" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
