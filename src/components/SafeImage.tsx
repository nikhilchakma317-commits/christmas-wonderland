import React, { useState } from 'react';
import { Icon, IconName } from './Icon';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: IconName;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'ac_unit',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-dark-surface-container-high via-dark-surface-container to-dark-surface-container-lowest text-accent p-4 ${className}`}
      >
        <Icon name={fallbackIcon} className="w-8 h-8 opacity-85" />
        {fallbackLabel && (
          <span className="font-label text-label-sm text-dark-on-surface-variant text-center">
            {fallbackLabel}
          </span>
        )}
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
};
