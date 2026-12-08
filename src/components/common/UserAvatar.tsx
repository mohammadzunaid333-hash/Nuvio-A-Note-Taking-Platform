import React, { useState, useEffect } from 'react';
import { User as UserIcon } from 'lucide-react';

/**
 * Universal Initial Generation Rules:
 * - Single-word name: first letter in uppercase (e.g. "Zunaid" -> "Z", "John" -> "J")
 * - Two-word name: first letter of both words in uppercase (e.g. "Mohammed Zunaid" -> "MZ", "Rahul Sharma" -> "RS")
 * - More than two words: first and last meaningful initials (e.g. "Arjun Kumar Reddy" -> "AR")
 * - Fallback: If name is missing, extract the first letter before '@' in email (uppercase)
 * - If neither exists, returns empty string to render the neutral User icon
 */
export function getUserInitials(name?: string | null, email?: string | null): string {
  if (name && typeof name === 'string' && name.trim()) {
    const clean = name.trim().replace(/\s+/g, ' ');
    const parts = clean.split(' ').filter(Boolean);
    if (parts.length === 1) {
      return (parts[0][0] || '').toUpperCase();
    }
    if (parts.length === 2) {
      return ((parts[0][0] || '') + (parts[1][0] || '')).toUpperCase();
    }
    if (parts.length > 2) {
      const first = parts[0][0] || '';
      const last = parts[parts.length - 1][0] || '';
      return (first + last).toUpperCase();
    }
  }

  if (email && typeof email === 'string' && email.trim()) {
    const handle = email.trim().split('@')[0] || '';
    if (handle.length > 0) {
      // Find first alphanumeric character
      const match = handle.match(/[a-zA-Z0-9]/);
      if (match) return match[0].toUpperCase();
      return (handle[0] || '').toUpperCase();
    }
  }

  return '';
}

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface UserAvatarProps {
  user?: {
    name?: string | null;
    email?: string | null;
    avatarUrl?: string | null;
  } | null;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  size?: AvatarSize;
  className?: string;
  onClick?: () => void;
  title?: string;
}

const SIZE_STYLES: Record<
  AvatarSize,
  {
    container: string;
    text: string;
    icon: string;
  }
> = {
  xs: {
    container: 'w-5 h-5 min-w-[20px]',
    text: 'text-[9px] font-semibold tracking-tighter',
    icon: 'w-3 h-3',
  },
  sm: {
    container: 'w-6 h-6 min-w-[24px]',
    text: 'text-[10px] font-semibold tracking-tight',
    icon: 'w-3.5 h-3.5',
  },
  md: {
    container: 'w-8 h-8 min-w-[32px]',
    text: 'text-xs font-semibold tracking-tight',
    icon: 'w-4 h-4',
  },
  lg: {
    container: 'w-10 h-10 min-w-[40px]',
    text: 'text-sm font-semibold',
    icon: 'w-5 h-5',
  },
  xl: {
    container: 'w-14 h-14 min-w-[56px]',
    text: 'text-lg font-bold',
    icon: 'w-7 h-7',
  },
};

export const UserAvatar: React.FC<UserAvatarProps> = ({
  user,
  name: propName,
  email: propEmail,
  avatarUrl: propAvatarUrl,
  size = 'sm',
  className = '',
  onClick,
  title,
}) => {
  const displayName = propName !== undefined ? propName : user?.name;
  const displayEmail = propEmail !== undefined ? propEmail : user?.email;
  const displayAvatarUrl = propAvatarUrl !== undefined ? propAvatarUrl : user?.avatarUrl;

  const [imageError, setImageError] = useState(false);

  // Reset image error state whenever avatarUrl changes
  useEffect(() => {
    setImageError(false);
  }, [displayAvatarUrl]);

  const initials = getUserInitials(displayName, displayEmail);
  const sizeConfig = SIZE_STYLES[size] || SIZE_STYLES.sm;

  const tooltip = title || displayName || displayEmail || 'User Account';

  // Has a valid, unfailed image URL (and not the generic mock placeholder)
  const hasValidImage = Boolean(
    displayAvatarUrl &&
      typeof displayAvatarUrl === 'string' &&
      displayAvatarUrl.trim().length > 0 &&
      !imageError
  );

  return (
    <div
      onClick={onClick}
      title={tooltip}
      className={`relative inline-flex items-center justify-center rounded-full shrink-0 select-none overflow-hidden border border-[#EAEAEA] bg-[#FAFAFA] text-[#202020] transition-colors ${sizeConfig.container} ${className}`}
    >
      {hasValidImage ? (
        <img
          src={displayAvatarUrl!}
          alt={displayName || 'Avatar'}
          onError={() => setImageError(true)}
          className="w-full h-full object-cover rounded-full"
          loading="lazy"
        />
      ) : initials ? (
        <span
          className={`flex items-center justify-center text-[#202020] uppercase ${sizeConfig.text}`}
        >
          {initials}
        </span>
      ) : (
        <UserIcon className={`text-[#888888] ${sizeConfig.icon}`} />
      )}
    </div>
  );
};
