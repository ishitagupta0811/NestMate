// components/layout/Navbar.jsx: the top bar. Shows different links for guests and logged-in users.
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { House, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { firstName } from '../../utils/format';

const linkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'bg-primary/10 text-primary' : 'text-ink/70 hover:text-ink'}`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false); // mobile menu

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  const links = (
    <>
      <NavLink to="/flats" className={linkClass} onClick={() => setMenuOpen(false)}>Browse flats</NavLink>
      <NavLink to="/post" className={linkClass} onClick={() => setMenuOpen(false)}>Post a flat</NavLink>
      {user && (
        <NavLink to="/my-listings" className={linkClass} onClick={() => setMenuOpen(false)}>My listings</NavLink>
      )}
      {user ? (
        <button className="btn btn-ghost" onClick={handleLogout}>
          <LogOut className="h-4 w-4" /> Logout ({firstName(user.name)})
        </button>
      ) : (
        <Link to="/login" className="btn btn-primary" onClick={() => setMenuOpen(false)}>Sign in</Link>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-cream/90 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-display text-xl font-bold">
          <House className="h-6 w-6 text-primary" />
          {/* one <span> so the flex gap doesn't split "Nest" and "Mate" */}
          <span>Nest<span className="text-primary">Mate</span></span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">{links}</div>

        {/* Mobile menu button */}
        <button className="btn btn-ghost md:hidden" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu">
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {menuOpen && <div className="flex flex-col gap-1 border-t border-ink/5 px-4 py-3 md:hidden">{links}</div>}
    </header>
  );
}
