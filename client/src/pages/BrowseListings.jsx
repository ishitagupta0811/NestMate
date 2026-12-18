// pages/BrowseListings.jsx: "/flats" : search, filter, sort and page through listings.
//
// All filters live in the URL (e.g. /flats?city=Pune&pets=true&page=2), not in component state.
// Why: the search can be shared as a link, and it survives a page refresh and the Back button.
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import useListings from '../hooks/useListings';
import useDebounce from '../hooks/useDebounce';
import FilterPanel from '../components/listings/FilterPanel';
import ListingCard from '../components/listings/ListingCard';
import Pagination from '../components/listings/Pagination';
import { ListingCardSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { SORT_OPTIONS } from '../utils/constants';
import usePageTitle from '../hooks/usePageTitle';

export default function BrowseListings() {
  usePageTitle('Browse flats');
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = Object.fromEntries(searchParams); // { city: 'Pune', pets: 'true', ... }
  const { listings, pagination, loading, error, retry } = useListings(searchParams.toString());

  const [showFilters, setShowFilters] = useState(false); // mobile bottom sheet
  const [searchText, setSearchText] = useState(filters.q || '');
  const debouncedSearch = useDebounce(searchText);

  // Changes one filter in the URL. Any filter change goes back to page 1.
  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  }

  function clearFilters() {
    setSearchText('');
    setSearchParams({});
  }

  // When the user stops typing, put the search text in the URL
  useEffect(() => {
    if (debouncedSearch !== (searchParams.get('q') || '')) updateFilter('q', debouncedSearch.trim());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch]);

  return (
    <div className="page">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h1 className="font-display text-3xl font-bold">Browse flats</h1>
        {/* On phones the search box gets its own full-width row */}
        <div className="flex flex-wrap gap-2 md:flex-nowrap">
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-3 h-4 w-4 text-ink/40" />
            <input className="input pl-9" placeholder="Search locality or title" value={searchText}
              onChange={(e) => setSearchText(e.target.value)} aria-label="Search" />
          </div>
          <select className="input flex-1 md:w-auto md:flex-none" value={filters.sort || 'newest'} aria-label="Sort"
            onChange={(e) => updateFilter('sort', e.target.value)}>
            {Object.entries(SORT_OPTIONS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button className="btn btn-outline md:hidden" onClick={() => setShowFilters(true)} aria-label="Filters">
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[260px_1fr]">
        {/* Filters: a sidebar on desktop, a bottom sheet on mobile */}
        <aside className="card hidden h-fit p-5 md:block">
          <FilterPanel filters={filters} onChange={updateFilter} onClear={clearFilters} />
        </aside>
        {showFilters && (
          <div className="fixed inset-0 z-50 bg-black/40 md:hidden" onClick={() => setShowFilters(false)}>
            <div className="absolute bottom-0 max-h-[85vh] w-full overflow-y-auto rounded-t-3xl bg-white p-5"
              onClick={(e) => e.stopPropagation()}>
              <button className="btn btn-ghost float-right -mr-2 -mt-2" onClick={() => setShowFilters(false)} aria-label="Close">
                <X className="h-5 w-5" />
              </button>
              <FilterPanel filters={filters} onChange={updateFilter} onClear={clearFilters} />
              <button className="btn btn-primary mt-4 w-full" onClick={() => setShowFilters(false)}>
                Show {pagination?.total ?? ''} results
              </button>
            </div>
          </div>
        )}

        <section>
          {!loading && !error && pagination && (
            <p className="mb-3 text-sm text-ink/60">{pagination.total} flats found</p>
          )}

          {/* The 4 possible states: loading -> error -> empty -> results */}
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => <ListingCardSkeleton key={i} />)}
            </div>
          ) : error ? (
            <ErrorState message={error.message} onRetry={retry} />
          ) : listings.length === 0 ? (
            <EmptyState title="No flats match these filters"
              message="Try widening the rent range or removing a filter."
              action={<button className="btn btn-outline" onClick={clearFilters}>Clear all filters</button>} />
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing, i) => <ListingCard key={listing._id} listing={listing} index={i} />)}
            </div>
          )}

          <Pagination page={pagination?.page} totalPages={pagination?.totalPages}
            onPageChange={(page) => updateFilter('page', String(page))} />
        </section>
      </div>
    </div>
  );
}
