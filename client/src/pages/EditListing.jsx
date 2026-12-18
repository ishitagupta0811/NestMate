// pages/EditListing.jsx: "/my-listings/:id/edit" (login required): change an existing listing.
// It loads the listing from "My listings", so only the owner can open it here
// (the server checks ownership again when saving).
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getMyListings, updateListing } from '../api/listings.api';
import ListingForm from '../components/listings/ListingForm/ListingForm';
import { listingToForm } from '../components/listings/ListingForm/formData';
import Spinner from '../components/common/Spinner';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import usePageTitle from '../hooks/usePageTitle';

export default function EditListing() {
  usePageTitle('Edit listing');
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getMyListings()
      .then((mine) => setListing(mine.find((l) => l._id === id) || null))
      .catch(setError)
      .finally(() => setLoading(false));
  }, [id]);

  async function handleSubmit(payload) {
    await updateListing(id, payload);
    toast.success('Listing updated');
    navigate('/my-listings');
  }

  if (loading) return <Spinner />;
  if (error) return <div className="page max-w-xl"><ErrorState message={error.message} /></div>;
  if (!listing) {
    return (
      <div className="page max-w-xl">
        <EmptyState title="Listing not found" message="It doesn't exist, or it isn't yours."
          action={<Link to="/my-listings" className="btn btn-primary">Back to My listings</Link>} />
      </div>
    );
  }

  return (
    <div className="page max-w-3xl">
      <h1 className="mb-6 font-display text-3xl font-bold">Edit listing</h1>
      <ListingForm initialData={listingToForm(listing)} isEdit submitLabel="Save changes" onSubmit={handleSubmit} />
    </div>
  );
}
