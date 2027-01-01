import React, {useState} from 'react';
import {Gem} from 'lucide-react';
import type {ProductImageFrame} from '../types';

interface JewelryImageProps {
  frame: ProductImageFrame;
  secondaryFrame?: ProductImageFrame;
  hovered?: boolean;
  className?: string;
  aspectClass?: string;
  priority?: boolean;
}

export const JewelryImage: React.FC<JewelryImageProps> = ({
  frame,
  secondaryFrame,
  hovered = false,
  className = '',
  aspectClass = 'aspect-[4/3]',
  priority = false,
}) => {
  const [primaryError, setPrimaryError] = useState(false);
  const [secondaryError, setSecondaryError] = useState(false);

  const primaryScale = frame.scale ?? 1;
  const secondaryScale = secondaryFrame?.scale ?? 1;

  return (
    <div
      className={`relative overflow-hidden bg-[#F2F0EC] ${aspectClass} ${className}`}
    >
      {primaryError ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F2F0EC] via-[#FAF9F6] to-[#E7E5E4] p-6 text-center">
          <Gem className="mb-3 h-7 w-7 stroke-[1.25] text-[#B08D57]" />
          <span className="font-serif text-sm tracking-wide text-[#78716C]">
            {frame.alt}
          </span>
        </div>
      ) : (
        <img
          src={frame.src}
          alt={frame.alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          onError={() => setPrimaryError(true)}
          style={{
            objectPosition: frame.objectPosition ?? '50% 50%',
            transform: hovered
              ? `scale(${(primaryScale * 1.04).toFixed(3)})`
              : `scale(${primaryScale})`,
          }}
          className={`h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            secondaryFrame && !secondaryError && hovered ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}

      {secondaryFrame && !secondaryError && (
        <img
          src={secondaryFrame.src}
          alt={secondaryFrame.alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setSecondaryError(true)}
          style={{
            objectPosition: secondaryFrame.objectPosition ?? '50% 50%',
            transform: hovered
              ? `scale(${(secondaryScale * 1.03).toFixed(3)})`
              : `scale(${secondaryScale})`,
          }}
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            hovered ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />
      )}
    </div>
  );
};
