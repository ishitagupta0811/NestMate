// pages/MyListings.jsx: "/my-listings" (login required): the poster's dashboard.
// Each listing shows its status and stats, with Edit / Refresh / Mark filled / Delete.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Eye, Phone, Pencil, RefreshCw, RotateCcw, CircleCheck, Trash2, Plus } from 'lucide-react';
import { deleteListing, getMyListings, refreshListing, updateStatus } from '../api/listings.api';
import Modal from '../components/common/Modal';
import { MyListingSkeleton } from '../components/common/Skeleton';
import usePageTitle from '../hooks/usePageTitle';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import { formatRupees, plural, timeAgo } from '../utils/format';

// "nextAllowedAt" from the server -> "in 5h"
function hoursUntil(date) {
  return Math.max(1, Math.ceil((new Date(date) - Date.now()) / (60 * 60 * 1000)));
}

export default function MyListings() {
  usePageTitle('My listings');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toDelete, setToDelete] = useState(null); // listing waiting for delete confirmation
  const [busyId, setBusyId] = useState(null); // listing with an action in progress

  function load() {
    setLoading(true);
    setError(null);
    getMyListings().then(setListings).catch(setError).finally(() => setLoading(false));
  }
  useEffect(load, []);

  // Replaces one listing in the list after it was changed on the server
  const replace = (updated) => setListings((list) => list.map((l) => (l._id === updated._id ? updated : l)));

  // Runs an action, shows a toast, and handles errors in one place
  async function runAction(listing, action, successMessage) {
    setBusyId(listing._id);
    try {
      await action();
      toast.success(successMessage);
    } catch (err) {
      if (err.code === 'REFRESH_TOO_SOON') {
        toast.error(`You can refresh again in ${hoursUntil(err.details.nextAllowedAt)}h`);
      } else {
        toast.error(err.message);
      }
    } finally {
      setBusyId(null);
    }
  }

  const handleRefresh = (l) => runAction(l, async () => replace(await refreshListing(l._id)), 'Moved to the top of the list');
  const handleStatus = (l) => {
    const status = l.status === 'active' ? 'filled' : 'active';
    return runAction(l, async () => replace(await updateStatus(l._id, status)),
      status === 'filled' ? 'Marked as filled' : 'Listing reopened');
  };
  const confirmDelete = async () => {
    const l = toDelete;
    setToDelete(null);
    await runAction(l, async () => {
      await deleteListing(l._id);
      setListings((list) => list.filter((x) => x._id !== l._id));
    }, 'Listing deleted');
  };

  if (loading) {
    return (
      <div className="page max-w-4xl space-y-4">
        <MyListingSkeleton />
        <MyListingSkeleton />
      </div>
    );
  }
  if (error) return <div className="page max-w-xl"><ErrorState message={error.message} onRetry={load} /></div>;

  return (
    <div className="page max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold">My listings</h1>
        <Link to="/post" className="btn btn-primary"><Plus className="h-4 w-4" /> Post a flat</Link>
      </div>

      {listings.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="You haven't posted any flats yet" message="Post your room and find the right flatmate."
            action={<Link to="/post" className="btn btn-primary">Post a flat</Link>} />
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {listings.map((l) => (
            <div key={l._id} className="card flex flex-col gap-4 p-4 sm:flex-row">
              <img src={l.images[0]?.url} alt={l.title} className="h-32 w-full rounded-xl object-cover sm:w-44" />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`chip ${l.status === 'active' ? 'bg-sage/15 text-sage' : 'bg-ink text-white'}`}>
                    {l.status === 'active' ? 'Active' : 'Filled'}
                  </span>
                  <span className="text-xs text-ink/40">Updated {timeAgo(l.refreshedAt)}</span>
                </div>
                <Link to={`/flats/${l._id}`} className="mt-1 block font-semibold hover:text-primary">{l.title}</Link>
                <p className="text-sm text-ink/60">{formatRupees(l.rent)}/month · {l.locality}, {l.city}</p>
                <div className="mt-2 flex gap-4 text-sm text-ink/60">
                  <span className="flex items-center gap-1"><Eye className="h-4 w-4" /> {plural(l.views, 'view')}</span>
                  <span className="flex items-center gap-1"><Phone className="h-4 w-4" /> {plural(l.contactReveals, 'contact reveal')}</span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to={`/my-listings/${l._id}/edit`} className="btn btn-outline py-1.5"><Pencil className="h-4 w-4" /> Edit</Link>
                  {/* Always shown (disabled when filled) so the buttons don't shift under the mouse */}
                  <button className="btn btn-outline py-1.5" disabled={busyId === l._id || l.status === 'filled'}
                    title={l.status === 'filled' ? 'Reopen the listing to refresh it' : 'Move to the top of the list'}
                    onClick={() => handleRefresh(l)}>
                    <RefreshCw className="h-4 w-4" /> Refresh
                  </button>
                  <button className="btn btn-outline py-1.5" disabled={busyId === l._id} onClick={() => handleStatus(l)}>
                    {l.status === 'active' ? <><CircleCheck className="h-4 w-4" /> Mark filled</> : <><RotateCcw className="h-4 w-4" /> Reopen</>}
                  </button>
                  <button className="btn btn-ghost py-1.5 text-red-600" disabled={busyId === l._id} onClick={() => setToDelete(l)}>
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={Boolean(toDelete)} onClose={() => setToDelete(null)} title="Delete this listing?">
        <p className="text-sm text-ink/70">"{toDelete?.title}" and its photos will be removed permanently.</p>
        <div className="mt-6 flex justify-end gap-2">
          <button className="btn btn-outline" onClick={() => setToDelete(null)}>Cancel</button>
          <button className="btn btn-danger" onClick={confirmDelete}>Delete</button>
        </div>
      </Modal>
    </div>
  );
}
