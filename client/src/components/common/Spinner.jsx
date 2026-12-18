// components/common/Spinner.jsx: a centred loading indicator.
import { LoaderCircle } from 'lucide-react';

export default function Spinner({ label = 'Loading…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-ink/60">
      <LoaderCircle className="h-5 w-5 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
