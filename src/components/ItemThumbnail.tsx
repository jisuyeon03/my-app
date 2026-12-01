import React, { useState } from 'react';
import { Package } from 'lucide-react';
import { sanitizeImageSrc } from '../utils/formatters';

interface ItemThumbnailProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export const ItemThumbnail: React.FC<ItemThumbnailProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);
  const safeSrc = sanitizeImageSrc(src);

  if (!safeSrc || hasError) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 flex flex-col items-center justify-center p-4 text-slate-400">
        <Package className="w-8 h-8 mb-1.5 text-slate-300" strokeWidth={1.6} />
        <span className="text-xs font-medium text-slate-400 text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
