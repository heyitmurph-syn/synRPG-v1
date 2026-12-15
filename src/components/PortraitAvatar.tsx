import { useState } from 'react';
import type { CharacterProfile } from '../game/gameData';

interface PortraitAvatarProps {
  character: CharacterProfile;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  highlighted?: boolean;
  dimmed?: boolean;
}

const SIZE_CLASSES: Record<NonNullable<PortraitAvatarProps['size']>, string> = {
  sm: 'w-10 h-10 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-20 h-20 text-base',
  xl: 'w-24 h-24 sm:w-28 sm:h-28 text-lg',
};

export function PortraitAvatar({
  character,
  size = 'md',
  highlighted = false,
  dimmed = false,
}: PortraitAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showImage = Boolean(character.portraitUrl) && !imgFailed;

  return (
    <div
      className={[
        'relative shrink-0 overflow-hidden rounded-xl transition-all duration-200',
        SIZE_CLASSES[size],
        highlighted
          ? 'ring-2 ring-[#E2A336] shadow-[0_0_24px_rgba(226,163,54,0.25)]'
          : 'ring-1 ring-[#4B3E34]',
        dimmed ? 'opacity-75 saturate-75' : 'opacity-100',
      ].join(' ')}
    >
      {showImage ? (
        <img
          src={character.portraitUrl}
          alt={character.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          aria-label={character.name}
          className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#3C2F24] to-[#231B15] font-display font-semibold tracking-wide text-[#E2A336]"
        >
          {character.initials}
        </div>
      )}
    </div>
  );
}
