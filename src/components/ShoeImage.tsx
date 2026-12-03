import { useEffect, useState } from 'react';
import { Footprints } from 'lucide-react';

interface ShoeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ShoeImage({ src, alt, className = '', fallbackLabel }: ShoeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container-low via-light-surface-container to-light-secondary-container/40 text-light-secondary p-4 text-center ${className}`}
      >
        <Footprints className="w-8 h-8 opacity-60" aria-hidden="true" />
        <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant max-w-[180px] truncate">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
