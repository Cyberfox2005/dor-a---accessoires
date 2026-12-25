import { useState } from 'react';
import { Gem } from 'lucide-react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  focalPoint?: string;
  loading?: 'lazy' | 'eager';
}

export function LuxuryImage({
  src,
  alt,
  className = '',
  focalPoint = '50% 50%',
  loading = 'lazy',
}: LuxuryImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F3EDE2] to-[#E5D8C3] dark:from-[#1C1819] dark:to-[#292022] text-[#7A6B54] dark:text-[#C8A252] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="h-8 w-8 opacity-60 stroke-[1.25]" aria-hidden="true" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      style={{ objectPosition: focalPoint }}
    />
  );
}
