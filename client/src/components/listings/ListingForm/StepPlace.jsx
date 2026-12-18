// Step 1: The place: title, location, size, rent, dates.
import Field from '../../common/Field';
import { BHK_TYPES, CITIES, FURNISHING, ROOM_TYPES } from '../../../utils/constants';

export default function StepPlace({ data, errors, update }) {
  // Builds the props for a simple text/number input bound to data[name]
  const input = (name, type = 'text', extra = {}) => ({
    name, type, value: data[name], className: `input ${errors[name] ? 'input-error' : ''}`,
    onChange: (e) => update(name, e.target.value), ...extra,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Listing title" error={errors.title} hint="e.g. Sunny private room in 3BHK near the metro">
          <input {...input('title')} maxLength={80} />
        </Field>
      </div>
      <Field label="City" error={errors.city}>
        <select {...input('city')}>
          <option value="">Choose a city</option>
          {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Locality / area" error={errors.locality}>
        <input {...input('locality')} placeholder="e.g. Koramangala 4th Block" maxLength={60} />
      </Field>
      <Field label="Flat size" error={errors.bhk}>
        <select {...input('bhk')}>
          <option value="">Choose</option>
          {BHK_TYPES.map((b) => <option key={b} value={b}>{b}</option>)}
        </select>
      </Field>
      <Field label="Room type">
        <select {...input('roomType')}>
          {Object.entries(ROOM_TYPES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      <Field label="Furnishing">
        <select {...input('furnishing')}>
          {Object.entries(FURNISHING).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      <Field label="Current flatmates" error={errors.currentFlatmates}>
        <input {...input('currentFlatmates', 'number', { min: 0, max: 10 })} />
      </Field>
      <Field label="Rent per month (₹)" error={errors.rent}>
        <input {...input('rent', 'number', { min: 1000, placeholder: '14500' })} />
      </Field>
      <Field label="Deposit (₹)" error={errors.deposit}>
        <input {...input('deposit', 'number', { min: 0, placeholder: '30000' })} />
      </Field>
      <Field label="Available from" error={errors.availableFrom}>
        <input {...input('availableFrom', 'date')} />
      </Field>
    </div>
  );
}
