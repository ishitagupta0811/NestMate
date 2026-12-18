// components/listings/LifestyleChips.jsx: small green tags like "Veg only", "Pets OK".
// Shown on cards and on the detail page, so seekers see the lifestyle fit before clicking.
import { Leaf, PawPrint, Laptop, Cigarette, UserRound } from 'lucide-react';

export default function LifestyleChips({ preferences }) {
  if (!preferences) return null;
  const chips = [];

  if (preferences.gender === 'female') chips.push({ icon: UserRound, label: 'Female only' });
  if (preferences.gender === 'male') chips.push({ icon: UserRound, label: 'Male only' });
  if (preferences.food === 'veg_only') chips.push({ icon: Leaf, label: 'Veg only' });
  if (preferences.petFriendly) chips.push({ icon: PawPrint, label: 'Pets OK' });
  if (preferences.wfhFriendly) chips.push({ icon: Laptop, label: 'WFH friendly' });
  if (preferences.smokingAllowed) chips.push({ icon: Cigarette, label: 'Smoking OK' });

  return (
    <div className="flex flex-wrap gap-1.5">
      {chips.map(({ icon: Icon, label }) => (
        <span key={label} className="chip bg-sage/15 text-sage">
          <Icon className="h-3 w-3" /> {label}
        </span>
      ))}
    </div>
  );
}
