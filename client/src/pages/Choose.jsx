// pages/Choose.jsx: "/start" : "I want to post a flat" or "I want to find a room".
// "Post" goes to /post (a protected page, so guests are asked to log in first and then come back).
// "Find" goes to /flats (public, no login needed to look around).
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { House, Search } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';

const OPTIONS = [
  { to: '/post', icon: House, title: 'I want to post a flat', text: 'I have a room to fill and want the right flatmate.' },
  { to: '/flats', icon: Search, title: 'I want to rent a room', text: "I'm looking for a room in a shared flat." },
];

// motion(Link) = a router Link that can also be animated
const MotionLink = motion.create(Link);

export default function Choose() {
  usePageTitle('Get started');

  return (
    <div className="page max-w-3xl">
      <h1 className="text-center font-display text-3xl font-bold md:text-4xl">What brings you here?</h1>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {OPTIONS.map(({ to, icon: Icon, title, text }, i) => (
          <MotionLink
            key={to}
            to={to}
            className="card group p-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            whileHover={{ y: -6, boxShadow: '0 16px 32px rgba(31,41,55,0.12)' }} // lift on hover
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-white">
              {/* The icon wiggles a little on hover */}
              <Icon className="h-7 w-7 transition-transform duration-300 group-hover:-rotate-12 group-hover:scale-110" />
            </div>
            <h2 className="mt-5 font-display text-xl font-semibold group-hover:text-primary">{title}</h2>
            <p className="mt-1 text-sm text-ink/60">{text}</p>
          </MotionLink>
        ))}
      </div>
    </div>
  );
}
