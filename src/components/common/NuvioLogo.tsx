import React from 'react';

export interface NuvioLogoProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  alt?: string;
}

const SIZE_MAP = {
  xs: 'w-4 h-4 rounded-[3px]',
  sm: 'w-5 h-5 rounded-[4px]',
  md: 'w-7 h-7 rounded-[6px]',
  lg: 'w-9 h-9 rounded-[8px]',
  xl: 'w-12 h-12 rounded-[10px]',
};

export const NuvioLogo: React.FC<NuvioLogoProps> = ({
  size = 'sm',
  className = '',
  alt = 'NUVIO Logo',
}) => {
  const sizeClasses = SIZE_MAP[size] || SIZE_MAP.sm;

  return (
    <img
      src="/assets/aistudio/Abstract_Open_Book_Icon_627694bf.png"
      alt={alt}
      className={`shrink-0 object-contain aspect-square select-none ${sizeClasses} ${className}`}
      loading="eager"
      decoding="async"
    />
  );
};
