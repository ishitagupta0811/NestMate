// pages/Landing.jsx: "/" : what NestMate is, with Framer Motion animations:
//   1. the headline appears word by word
//   2. three sample listing cards float gently up and down
//   3. a soft coloured blob drifts in the background
//   4. "How it works" steps slide in one after another when scrolled into view
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ImagePlus, Laptop, Leaf, MessageCircle, PawPrint, Search } from 'lucide-react';
import usePageTitle from '../hooks/usePageTitle';

const HEADLINE = "Find a room in a flat you'll actually like.";

// Mock listing cards for the hero (not real data)
const SAMPLE_CARDS = [
  { photo: '1502672260266-1c1ef2d93688', rent: '₹14,500', place: 'Koramangala, Bangalore', chips: [[Leaf, 'Veg only'], [Laptop, 'WFH']] },
  { photo: '1505691938895-1758d7feb511', rent: '₹11,000', place: 'Hinjewadi, Pune', chips: [[PawPrint, 'Pets OK']] },
  { photo: '1540518614846-7eded433c457', rent: '₹13,000', place: 'Gachibowli, Hyderabad', chips: [[Laptop, 'WFH']] },
];

const STEPS = [
  { icon: ImagePlus, title: 'Post your room', text: 'Rent, photos and house rules in one clear listing.' },
  { icon: Search, title: 'Filter what matters', text: 'City, budget, veg/non-veg, pets, WFH. See the fit before you call.' },
  { icon: MessageCircle, title: 'Message on WhatsApp', text: 'One tap to contact the owner. No broker, no fee.' },
];

function SampleCard({ card, className, delay }) {
  return (
    <motion.div
      className={`card absolute w-56 overflow-hidden ${className}`}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: [0, -12, 0] }} // up and down
      transition={{
        opacity: { duration: 0.6, delay },
        y: { duration: 5, repeat: Infinity, ease: 'easeInOut', delay },
      }}
    >
      <img src={`https://images.unsplash.com/photo-${card.photo}?w=500&q=60`} alt="" className="h-28 w-full object-cover" />
      <div className="p-3">
        <p className="font-display font-semibold">{card.rent}<span className="text-xs font-normal text-ink/50"> /month</span></p>
        <p className="text-xs text-ink/60">{card.place}</p>
        <div className="mt-2 flex gap-1">
          {card.chips.map(([Icon, label]) => (
            <span key={label} className="chip bg-sage/15 text-[10px] text-sage"><Icon className="h-3 w-3" /> {label}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export default function Landing() {
  usePageTitle();

  return (
    <div className="relative overflow-hidden">
      {/* Background blob */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gradient-to-br from-primary/30 to-sage/30 blur-3xl"
        animate={{ x: [0, -40, 0], y: [0, 30, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="page relative">
        {/* Hero */}
        <section className="grid items-center gap-10 py-8 md:grid-cols-2 md:py-16">
          <div>
            <motion.span className="chip bg-sage/15 text-sage" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              No brokers · No fees
            </motion.span>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-5xl">
              {HEADLINE.split(' ').map((word, i) => (
                <motion.span
                  key={i}
                  className={`mr-[0.25em] inline-block ${word === 'actually' || word === 'like.' ? 'text-primary' : ''}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.08, duration: 0.4 }}
                >
                  {word}
                </motion.span>
              ))}
            </h1>
            <motion.p
              className="mt-4 max-w-md text-lg text-ink/70"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              NestMate connects people with a spare room to people looking for one, with real filters,
              real photos and one-tap WhatsApp contact.
            </motion.p>
            <motion.div
              className="mt-8 flex flex-wrap gap-3"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.1 }}
            >
              <Link to="/start" className="btn btn-primary px-6 py-3 text-base">
                Get started <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/flats" className="btn btn-outline px-6 py-3 text-base">Browse flats</Link>
            </motion.div>
          </div>

          {/* Floating sample cards (hidden on small phones to keep the page short) */}
          <div className="relative hidden h-[460px] sm:block">
            <SampleCard card={SAMPLE_CARDS[0]} className="left-4 top-0 z-10 rotate-[-3deg]" delay={0.3} />
            <SampleCard card={SAMPLE_CARDS[1]} className="right-4 top-16 z-20 rotate-[2deg]" delay={0.6} />
            <SampleCard card={SAMPLE_CARDS[2]} className="bottom-0 left-20 z-30 rotate-[-1deg]" delay={0.9} />
          </div>
        </section>

        {/* How it works: each step animates in when it scrolls into view */}
        <section className="py-12">
          <h2 className="text-center font-display text-3xl font-bold">How it works</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <motion.div
                key={title}
                className="card p-6"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{index + 1}. {title}</h3>
                <p className="mt-1 text-sm text-ink/60">{text}</p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Final call-to-action band */}
        <motion.section
          className="my-8 rounded-3xl bg-ink px-6 py-12 text-center text-white"
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <h2 className="font-display text-3xl font-bold">Your next home is a few taps away.</h2>
          <p className="mt-2 text-white/70">Post a room in 3 minutes, or start browsing. No sign-up needed to look.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/post" className="btn btn-primary px-6 py-3">Post a flat</Link>
            <Link to="/flats" className="btn bg-white px-6 py-3 text-ink hover:bg-white/90">Find a room</Link>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
