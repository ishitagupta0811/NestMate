// Step 2: Lifestyle & preferences, amenities and the description.
import Field from '../../common/Field';
import { AMENITIES, FOOD_PREF, GENDER_PREF } from '../../../utils/constants';

const YES_NO = [
  ['petFriendly', 'Pets are welcome'],
  ['smokingAllowed', 'Smoking is allowed'],
  ['wfhFriendly', 'Good for work-from-home'],
];

export default function StepLifestyle({ data, errors, update, updatePref }) {
  function toggleAmenity(key) {
    const list = data.amenities.includes(key)
      ? data.amenities.filter((a) => a !== key)
      : [...data.amenities, key];
    update('amenities', list);
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Who can live here?">
          <select className="input" value={data.preferences.gender} onChange={(e) => updatePref('gender', e.target.value)}>
            {Object.entries(GENDER_PREF).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Food preference">
          <select className="input" value={data.preferences.food} onChange={(e) => updatePref('food', e.target.value)}>
            {Object.entries(FOOD_PREF).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      </div>

      <div className="space-y-1">
        {YES_NO.map(([key, label]) => (
          <label key={key} className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-primary" checked={data.preferences[key]}
              onChange={(e) => updatePref(key, e.target.checked)} />
            {label}
          </label>
        ))}
      </div>

      <div>
        <p className="mb-2 text-sm font-medium">Amenities</p>
        <div className="flex flex-wrap gap-2">
          {Object.entries(AMENITIES).map(([key, label]) => {
            const active = data.amenities.includes(key);
            return (
              <button key={key} type="button" onClick={() => toggleAmenity(key)}
                className={`chip border ${active ? 'border-sage bg-sage text-white' : 'border-ink/15 bg-white text-ink/70'}`}>
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <Field label="About the flat & flatmates" error={errors.description}
        hint={`${data.description.trim().length}/1000 (at least 30 characters)`}>
        <textarea className={`input min-h-32 ${errors.description ? 'input-error' : ''}`} maxLength={1000}
          value={data.description} onChange={(e) => update('description', e.target.value)}
          placeholder="Who lives here, what the flat is like, house rules…" />
      </Field>
    </div>
  );
}
