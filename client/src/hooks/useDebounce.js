// hooks/useDebounce.js: waits until the user STOPS changing a value.
// Used for the search box: we search 400 ms after the last key press,
// instead of sending a request on every single key press.
import { useEffect, useState } from 'react';

export default function useDebounce(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // a new key press cancels the previous timer
  }, [value, delay]);

  return debounced;
}
