// hooks/usePageTitle.js: sets the browser tab title, e.g. "Browse flats · NestMate".
import { useEffect } from 'react';

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · NestMate` : 'NestMate: Find your flatmate';
  }, [title]);
}
