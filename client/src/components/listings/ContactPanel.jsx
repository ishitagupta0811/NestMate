// components/listings/ContactPanel.jsx: how a seeker gets in touch with the owner.
//   Guest      -> "Sign in to contact" (comes back to this page after login)
//   Owner      -> "This is your listing" + link to manage it
//   Logged in  -> "Show contact" -> phone number + WhatsApp + Call buttons
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { MessageCircle, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getContact } from '../../api/listings.api';
import { buildTelLink, buildWhatsAppLink } from '../../utils/contact';

export default function ContactPanel({ listing }) {
  const { user } = useAuth();
  const location = useLocation();
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(false);

  if (listing.status === 'filled') {
    return <p className="rounded-xl bg-ink/5 p-4 text-sm text-ink/70">This room has been filled. Look for similar flats!</p>;
  }

  if (!user) {
    return (
      <Link to={`/login?next=${encodeURIComponent(location.pathname)}`} className="btn btn-primary w-full">
        Sign in to contact
      </Link>
    );
  }

  if (listing.owner?._id === user._id) {
    return (
      <div className="rounded-xl bg-sage/10 p-4 text-sm">
        This is your listing. <Link to="/my-listings" className="font-semibold text-primary">Manage it</Link>
      </div>
    );
  }

  async function showContact() {
    setLoading(true);
    try {
      setContact(await getContact(listing._id));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!contact) {
    return (
      <button className="btn btn-primary w-full" onClick={showContact} disabled={loading}>
        <Phone className="h-4 w-4" /> {loading ? 'Loading…' : 'Show contact'}
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-sm text-ink/60">
        {contact.ownerName}: <span className="font-semibold text-ink">+91 {contact.contactPhone}</span>
      </p>
      {contact.whatsappAvailable && (
        <a href={buildWhatsAppLink(contact.contactPhone, listing.title)} target="_blank" rel="noreferrer"
          className="btn w-full bg-green-600 text-white hover:bg-green-700">
          <MessageCircle className="h-4 w-4" /> WhatsApp
        </a>
      )}
      <a href={buildTelLink(contact.contactPhone)} className="btn btn-outline w-full">
        <Phone className="h-4 w-4" /> Call
      </a>
    </div>
  );
}
