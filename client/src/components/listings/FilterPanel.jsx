// components/listings/FilterPanel.jsx: all browse filters.
// It does not keep its own state: it shows the values from the URL (filters)
// and calls onChange(key, value) when the user changes something.
import { BHK_TYPES, CITIES, FOOD_PREF, FURNISHING, GENDER_PREF, ROOM_TYPES } from '../../utils/constants';

// Adds or removes a value in a comma list: ("2BHK,3BHK", "3BHK") -> "2BHK"
function toggleInList(list, value) {
  const values = list ? list.split(',') : [];
  const updated = values.includes(value) ? values.filter((v) => v !== value) : [...values, value];
  return updated.join(',');
}

function Section({ title, children }) {
  return (
    <div className="border-b border-ink/5 py-4 last:border-0">
      <p className="mb-2 text-sm font-semibold">{title}</p>
      {children}
    </div>
  );
}

function ToggleChip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`chip border ${active ? 'border-primary bg-primary text-white' : 'border-ink/15 bg-white text-ink/70'}`}>
      {children}
    </button>
  );
}

export default function FilterPanel({ filters, onChange, onClear }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Filters</h2>
        <button className="text-sm font-medium text-primary" onClick={onClear}>Clear all</button>
      </div>

      <Section title="City">
        <select className="input" value={filters.city || ''} onChange={(e) => onChange('city', e.target.value)}>
          <option value="">All cities</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Section>

      <Section title="Rent per month (₹)">
        <div className="flex gap-2">
          <input type="number" className="input" placeholder="Min" min="0" value={filters.minRent || ''}
            onChange={(e) => onChange('minRent', e.target.value)} />
          <input type="number" className="input" placeholder="Max" min="0" value={filters.maxRent || ''}
            onChange={(e) => onChange('maxRent', e.target.value)} />
        </div>
      </Section>

      <Section title="BHK">
        <div className="flex flex-wrap gap-1.5">
          {BHK_TYPES.map((b) => (
            <ToggleChip key={b} active={filters.bhk?.split(',').includes(b)}
              onClick={() => onChange('bhk', toggleInList(filters.bhk, b))}>{b}</ToggleChip>
          ))}
        </div>
      </Section>

      <Section title="Room type">
        <select className="input" value={filters.roomType || ''} onChange={(e) => onChange('roomType', e.target.value)}>
          <option value="">Any</option>
          {Object.entries(ROOM_TYPES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Section>

      <Section title="Furnishing">
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(FURNISHING).map(([value, label]) => (
            <ToggleChip key={value} active={filters.furnishing?.split(',').includes(value)}
              onClick={() => onChange('furnishing', toggleInList(filters.furnishing, value))}>{label}</ToggleChip>
          ))}
        </div>
      </Section>

      <Section title="I am">
        <select className="input" value={filters.gender || ''} onChange={(e) => onChange('gender', e.target.value)}>
          <option value="">Show all</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
        </select>
        <p className="mt-1 text-xs text-ink/50">Shows flats open to you, including "{GENDER_PREF.any}".</p>
      </Section>

      <Section title="Food">
        <select className="input" value={filters.food || ''} onChange={(e) => onChange('food', e.target.value)}>
          <option value="">Show all</option>
          <option value="veg_only">{FOOD_PREF.veg_only} homes</option>
          <option value="non_veg_ok">I eat non-veg</option>
        </select>
      </Section>

      <Section title="Lifestyle">
        {[['pets', 'Pet friendly'], ['wfh', 'WFH friendly'], ['smoking', 'Smoking allowed']].map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 py-1 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={filters[key] === 'true'}
              onChange={(e) => onChange(key, e.target.checked ? 'true' : '')} />
            {label}
          </label>
        ))}
      </Section>
    </div>
  );
}
