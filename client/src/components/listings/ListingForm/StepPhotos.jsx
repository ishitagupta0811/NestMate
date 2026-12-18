// Step 3: Photos & contact details.
import Field from '../../common/Field';
import ImageUploader from '../ImageUploader';

export default function StepPhotos({ data, errors, update }) {
  return (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-sm font-medium">Photos</p>
        <ImageUploader images={data.images} onChange={(imgs) => update('images', imgs)} error={errors.images} />
      </div>
      <Field label="Contact phone" error={errors.contactPhone} hint="Only shown to logged-in users who click 'Show contact'">
        <input type="tel" className={`input ${errors.contactPhone ? 'input-error' : ''}`}
          value={data.contactPhone} onChange={(e) => update('contactPhone', e.target.value)} />
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" className="h-4 w-4 accent-primary" checked={data.whatsappAvailable}
          onChange={(e) => update('whatsappAvailable', e.target.checked)} />
        This number is on WhatsApp
      </label>
    </div>
  );
}
