// Step 4: Review everything before publishing.
import LifestyleChips from '../LifestyleChips';
import { AMENITIES, FURNISHING, ROOM_TYPES } from '../../../utils/constants';
import { formatDate, formatRupees } from '../../../utils/format';

export default function StepReview({ data, goToStep }) {
  const rows = [
    ['Title', data.title, 0],
    ['Location', `${data.locality}, ${data.city}`, 0],
    ['Flat', `${data.bhk} · ${ROOM_TYPES[data.roomType]} · ${FURNISHING[data.furnishing]}`, 0],
    ['Rent / Deposit', `${formatRupees(data.rent)} / ${formatRupees(data.deposit)}`, 0],
    ['Available from', data.availableFrom ? formatDate(data.availableFrom) : '-', 0],
    ['Amenities', data.amenities.map((a) => AMENITIES[a]).join(', ') || 'None', 1],
    ['Contact', `+91 ${data.contactPhone}${data.whatsappAvailable ? ' (WhatsApp)' : ''}`, 2],
  ];

  return (
    <div className="space-y-4">
      {data.images[0] && (
        <img src={data.images[0].url} alt="Cover" className="h-48 w-full rounded-xl object-cover" />
      )}
      <LifestyleChips preferences={data.preferences} />
      <dl className="divide-y divide-ink/5 text-sm">
        {rows.map(([label, value, step]) => (
          <div key={label} className="flex justify-between gap-4 py-2">
            <dt className="text-ink/60">{label}</dt>
            <dd className="text-right">
              {value}{' '}
              <button type="button" className="ml-2 text-xs font-semibold text-primary" onClick={() => goToStep(step)}>
                Edit
              </button>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
