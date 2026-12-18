// components/listings/ImageGallery.jsx: a big photo with clickable thumbnails below.
import { useState } from 'react';

export default function ImageGallery({ images = [], title }) {
  const [current, setCurrent] = useState(0);
  if (images.length === 0) return null;

  return (
    <div>
      <img src={images[current].url} alt={`${title}: photo ${current + 1}`}
        className="h-72 w-full rounded-2xl object-cover md:h-96" />
      {images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button key={img.url} onClick={() => setCurrent(i)} aria-label={`Show photo ${i + 1}`}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg ring-2 ${i === current ? 'ring-primary' : 'ring-transparent'}`}>
              <img src={img.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
