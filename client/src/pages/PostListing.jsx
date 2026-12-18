// pages/PostListing.jsx: "/post" (login required): create a new listing.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CircleCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createListing } from '../api/listings.api';
import ListingForm from '../components/listings/ListingForm/ListingForm';
import { emptyForm } from '../components/listings/ListingForm/formData';
import usePageTitle from '../hooks/usePageTitle';

export default function PostListing() {
  usePageTitle('Post a flat');
  const { user } = useAuth();
  const [created, setCreated] = useState(null); // the new listing, once published

  async function handleSubmit(payload) {
    const listing = await createListing(payload);
    toast.success('Your listing is live!');
    setCreated(listing);
  }

  // Success screen
  if (created) {
    return (
      <div className="page max-w-lg">
        <div className="card p-10 text-center">
          <CircleCheck className="mx-auto h-14 w-14 text-sage" />
          <h1 className="mt-4 font-display text-2xl font-bold">Your flat is listed!</h1>
          <p className="mt-2 text-sm text-ink/60">Seekers can now find it and contact you.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to={`/flats/${created._id}`} className="btn btn-primary">View your listing</Link>
            <Link to="/my-listings" className="btn btn-outline">Go to My listings</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page max-w-3xl">
      <h1 className="mb-6 font-display text-3xl font-bold">Post a flat</h1>
      <ListingForm initialData={emptyForm(user.phone)} submitLabel="Publish listing" onSubmit={handleSubmit} />
    </div>
  );
}
