import React, { useState } from 'react';
import { MaterialIcon } from './MaterialIcon';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  fallbackIcon?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
  fallbackIcon = 'view_in_ar',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-primary-fixed via-secondary-fixed/60 to-tertiary-fixed/50 text-primary p-4 text-center ${className}`}
      >
        <div className="w-12 h-12 rounded-2xl bg-surface-container-lowest/90 flex items-center justify-center shadow-sm mb-2">
          <MaterialIcon name={fallbackIcon} filled className="text-primary text-[26px]" />
        </div>
        {fallbackTitle && (
          <span className="font-label-md text-xs font-semibold text-on-primary-fixed truncate max-w-full">
            {fallbackTitle}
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
