// components/listings/ListingCard.jsx: one listing in the browse grid.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import LifestyleChips from './LifestyleChips';
import { ROOM_TYPES } from '../../utils/constants';
import { formatRupees, timeAgo } from '../../utils/format';

const MotionLink = motion.create(Link);

// index: position in the grid, used to make the cards appear one after another
export default function ListingCard({ listing, index = 0 }) {
  const photo = listing.images?.[0]?.url;

  return (
    <MotionLink
      to={`/flats/${listing._id}`}
      className="card group block overflow-hidden transition-shadow hover:shadow-md"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index, 8) * 0.05 }}
      whileHover={{ y: -4 }}
    >
      <div className="relative h-44 bg-ink/5">
        {photo && (
          <img src={photo} alt={listing.title} loading="lazy" className="h-full w-full object-cover" />
        )}
        <span className="chip absolute left-3 top-3 bg-white/90 text-ink">{ROOM_TYPES[listing.roomType]}</span>
      </div>

      <div className="space-y-2 p-4">
        <p className="font-display text-xl font-semibold">
          {formatRupees(listing.rent)}
          <span className="text-sm font-normal text-ink/50"> /month</span>
        </p>
        <h3 className="line-clamp-1 font-medium group-hover:text-primary">{listing.title}</h3>
        <p className="flex items-center gap-1 text-sm text-ink/60">
          <MapPin className="h-3.5 w-3.5" /> {listing.locality}, {listing.city} · {listing.bhk}
        </p>
        <LifestyleChips preferences={listing.preferences} />
        <p className="text-xs text-ink/40">Updated {timeAgo(listing.refreshedAt)}</p>
      </div>
    </MotionLink>
  );
}
