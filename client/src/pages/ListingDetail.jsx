// pages/ListingDetail.jsx: "/flats/:id" : everything about one listing.
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BedDouble, CalendarDays, MapPin, Sofa, Users, Utensils, UserRound, Check } from 'lucide-react';
import { getListing } from '../api/listings.api';
import ImageGallery from '../components/listings/ImageGallery';
import LifestyleChips from '../components/listings/LifestyleChips';
import ContactPanel from '../components/listings/ContactPanel';
import { ListingDetailSkeleton } from '../components/common/Skeleton';
import usePageTitle from '../hooks/usePageTitle';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { AMENITIES, FOOD_PREF, FURNISHING, GENDER_PREF, ROOM_TYPES } from '../utils/constants';
import { firstName, formatDate, formatRupees, timeAgo } from '../utils/format';

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  usePageTitle(listing?.title || 'Flat details');

  useEffect(() => {
    setLoading(true);
    setError(null);
    getListing(id)
      .then(setListing)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <ListingDetailSkeleton />;

  // 404 (deleted) or 400 (bad id in the URL) -> friendly "not found" page
  if (error?.status === 404 || error?.status === 400) {
    return (
      <div className="page max-w-xl">
        <EmptyState title="Listing not found" message="This listing doesn't exist or was removed."
          action={<Link to="/flats" className="btn btn-primary">Browse other flats</Link>} />
      </div>
    );
  }
  if (error) return <div className="page max-w-xl"><ErrorState message={error.message} /></div>;

  const facts = [
    { icon: BedDouble, label: `${listing.bhk} · ${ROOM_TYPES[listing.roomType]}` },
    { icon: Sofa, label: FURNISHING[listing.furnishing] },
    { icon: Users, label: `${listing.currentFlatmates} current flatmate(s)` },
    { icon: CalendarDays, label: `Available from ${formatDate(listing.availableFrom)}` },
    { icon: UserRound, label: GENDER_PREF[listing.preferences.gender] },
    { icon: Utensils, label: FOOD_PREF[listing.preferences.food] },
  ];

  return (
    <div className="page">
      <Link to="/flats" className="text-sm text-ink/60 hover:text-primary">← Back to all flats</Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div>
          <ImageGallery images={listing.images} title={listing.title} />

          <div className="mt-6 flex flex-wrap items-center gap-2">
            {listing.status === 'filled' && <span className="chip bg-ink text-white">Filled</span>}
            <LifestyleChips preferences={listing.preferences} />
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold">{listing.title}</h1>
          <p className="mt-1 flex items-center gap-1 text-ink/60">
            <MapPin className="h-4 w-4" /> {listing.locality}, {listing.city}
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2 text-sm">
                <Icon className="h-4 w-4 text-primary" /> {label}
              </div>
            ))}
          </div>

          <h2 className="mt-8 font-display text-xl font-semibold">About the flat</h2>
          <p className="mt-2 whitespace-pre-line text-ink/80">{listing.description}</p>

          {listing.amenities.length > 0 && (
            <>
              <h2 className="mt-8 font-display text-xl font-semibold">Amenities</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {listing.amenities.map((a) => (
                  <span key={a} className="chip bg-white text-ink ring-1 ring-ink/10">
                    <Check className="h-3 w-3 text-sage" /> {AMENITIES[a]}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Price + contact box (sticks to the side on desktop) */}
        <aside className="card h-fit space-y-4 p-6 lg:sticky lg:top-24">
          <p className="font-display text-3xl font-bold">
            {formatRupees(listing.rent)}<span className="text-base font-normal text-ink/50"> /month</span>
          </p>
          <p className="text-sm text-ink/60">Deposit: {formatRupees(listing.deposit)}</p>
          <ContactPanel listing={listing} />
          <p className="text-xs text-ink/40">
            Posted by {firstName(listing.owner?.name)} · {timeAgo(listing.createdAt)}
          </p>
        </aside>
      </div>
    </div>
  );
}
