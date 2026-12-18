// hooks/useListings.js: loads the browse results for the current filters.
// queryString is the URL's query, e.g. "city=Pune&pets=true". When it changes, we fetch again.
import { useCallback, useEffect, useState } from 'react';
import { getListings } from '../api/listings.api';

export default function useListings(queryString) {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    // If the filters change before this request finishes, ignore its (now outdated) result
    let ignore = false;
    setLoading(true);
    setError(null);

    const params = Object.fromEntries(new URLSearchParams(queryString));
    getListings(params)
      .then((res) => {
        if (ignore) return;
        setListings(res.data);
        setPagination(res.pagination);
      })
      .catch((err) => !ignore && setError(err))
      .finally(() => !ignore && setLoading(false));

    return () => {
      ignore = true;
    };
  }, [queryString, reloadCount]);

  // Used by the "Try again" button
  const retry = useCallback(() => setReloadCount((n) => n + 1), []);

  return { listings, pagination, loading, error, retry };
}
