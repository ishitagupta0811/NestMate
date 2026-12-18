// components/listings/ImageUploader.jsx: pick photos, check them, upload, preview, remove.
// Photos are uploaded as soon as they are picked; the form only keeps their { url, publicId }.
import { useState } from 'react';
import toast from 'react-hot-toast';
import { ImagePlus, LoaderCircle, X } from 'lucide-react';
import { uploadImages } from '../../api/uploads.api';
import { IMAGE_TYPES, MAX_IMAGES, MAX_IMAGE_SIZE_MB } from '../../utils/constants';

export default function ImageUploader({ images, onChange, error }) {
  const [uploading, setUploading] = useState(false);

  async function handleFiles(e) {
    const files = Array.from(e.target.files);
    e.target.value = ''; // so the same file can be picked again later

    // Check in the browser first, so the user gets instant feedback
    const spaceLeft = MAX_IMAGES - images.length;
    if (files.length > spaceLeft) return toast.error(`You can add ${spaceLeft} more photo(s), max ${MAX_IMAGES}.`);
    const badType = files.find((f) => !IMAGE_TYPES.includes(f.type));
    if (badType) return toast.error(`${badType.name}: only JPG, PNG or WEBP images are allowed.`);
    const tooBig = files.find((f) => f.size > MAX_IMAGE_SIZE_MB * 1024 * 1024);
    if (tooBig) return toast.error(`${tooBig.name} is larger than ${MAX_IMAGE_SIZE_MB} MB.`);

    setUploading(true);
    try {
      const uploaded = await uploadImages(files);
      onChange([...images, ...uploaded]);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  }

  function removeImage(url) {
    onChange(images.filter((img) => img.url !== url));
  }

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {images.map((img, i) => (
          <div key={img.url} className="relative aspect-square overflow-hidden rounded-xl">
            <img src={img.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && <span className="chip absolute bottom-1 left-1 bg-white/90 text-[10px] text-ink">Cover</span>}
            <button type="button" onClick={() => removeImage(img.url)} aria-label="Remove photo"
              className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black">
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}

        {images.length < MAX_IMAGES && (
          <label className={`flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed text-xs
            ${error ? 'border-red-400 text-red-500' : 'border-ink/20 text-ink/50 hover:border-primary hover:text-primary'}`}>
            {uploading ? <LoaderCircle className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
            {uploading ? 'Uploading…' : 'Add photos'}
            <input type="file" accept={IMAGE_TYPES.join(',')} multiple className="hidden"
              onChange={handleFiles} disabled={uploading} />
          </label>
        )}
      </div>
      <p className={`mt-2 text-xs ${error ? 'text-red-600' : 'text-ink/50'}`}>
        {error || `Up to ${MAX_IMAGES} photos, JPG/PNG/WEBP, max ${MAX_IMAGE_SIZE_MB} MB each. The first photo is the cover.`}
      </p>
    </div>
  );
}
