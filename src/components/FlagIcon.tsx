import React from 'react';

export type CountryCode =
  | 'pl'
  | 'en'
  | 'us'
  | 'gb'
  | 'es'
  | 'de'
  | 'fr'
  | 'it'
  | 'pt'
  | 'nl'
  | 'ua'
  | 'cz'
  | 'jp'
  | 'kr'
  | 'cn';

interface FlagIconProps {
  country: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showBorder?: boolean;
}

export const FlagIcon: React.FC<FlagIconProps> = ({
  country,
  size = 'sm',
  className = '',
  showBorder = true,
}) => {
  const code = (country || 'en').toLowerCase().trim();

  const sizeClasses = {
    xs: 'w-4 h-3 text-[10px]',
    sm: 'w-5 h-3.5 text-xs',
    md: 'w-6 h-4 text-sm',
    lg: 'w-8 h-5 text-base',
    xl: 'w-10 h-7 text-lg',
  };

  const borderClass = showBorder ? 'border border-black/10 dark:border-white/20 shadow-xs' : '';

  // Render SVG Flags for crisp, pixel-perfect rendering across all devices & themes
  const renderSVG = () => {
    switch (code) {
      case 'pl':
      case 'poland':
      case 'polish':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <g fillRule="evenodd">
              <path fill="#fff" d="M640 480H0V0h640z" />
              <path fill="#dc143c" d="M640 480H0V240h640z" />
            </g>
          </svg>
        );
      case 'us':
      case 'usa':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <g fillRule="evenodd">
              <path fill="#bd3d44" d="M0 0h640v480H0z" />
              <path stroke="#fff" strokeWidth="37" d="M0 55.4h640M0 129.2h640M0 203h640M0 277h640M0 350.8h640M0 424.6h640" />
              <path fill="#192f5d" d="M0 0h256v258.5H0z" />
              <g fill="#fff">
                <circle cx="32" cy="26" r="8" />
                <circle cx="96" cy="26" r="8" />
                <circle cx="160" cy="26" r="8" />
                <circle cx="224" cy="26" r="8" />
                <circle cx="64" cy="52" r="8" />
                <circle cx="128" cy="52" r="8" />
                <circle cx="192" cy="52" r="8" />
                <circle cx="32" cy="78" r="8" />
                <circle cx="96" cy="78" r="8" />
                <circle cx="160" cy="78" r="8" />
                <circle cx="224" cy="78" r="8" />
                <circle cx="64" cy="104" r="8" />
                <circle cx="128" cy="104" r="8" />
                <circle cx="192" cy="104" r="8" />
                <circle cx="32" cy="130" r="8" />
                <circle cx="96" cy="130" r="8" />
                <circle cx="160" cy="130" r="8" />
                <circle cx="224" cy="130" r="8" />
                <circle cx="64" cy="156" r="8" />
                <circle cx="128" cy="156" r="8" />
                <circle cx="192" cy="156" r="8" />
                <circle cx="32" cy="182" r="8" />
                <circle cx="96" cy="182" r="8" />
                <circle cx="160" cy="182" r="8" />
                <circle cx="224" cy="182" r="8" />
                <circle cx="64" cy="208" r="8" />
                <circle cx="128" cy="208" r="8" />
                <circle cx="192" cy="208" r="8" />
                <circle cx="32" cy="234" r="8" />
                <circle cx="96" cy="234" r="8" />
                <circle cx="160" cy="234" r="8" />
                <circle cx="224" cy="234" r="8" />
              </g>
            </g>
          </svg>
        );
      case 'gb':
      case 'uk':
      case 'en':
      case 'english':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#012169" d="M0 0h640v480H0z" />
            <path fill="#FFF" d="m75 0 245 180L565 0h75v60L405 240l235 180v60h-75L320 300 75 480H0v-60l235-180L0 60V0h75z" />
            <path fill="#C8102E" d="m0 0 270 200h-50L0 35V0zm640 0L370 200h50l220-165V0zM0 480l270-200h-50L0 445v35zm640 0L370 280h50l220 165v35z" />
            <path fill="#FFF" d="M240 0h160v480H240zM0 160h640v160H0z" />
            <path fill="#C8102E" d="M270 0h100v480H270zM0 190h640v100H0z" />
          </svg>
        );
      case 'de':
      case 'german':
      case 'germany':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#000" d="M0 0h640v160H0z" />
            <path fill="#d00" d="M0 160h640v160H0z" />
            <path fill="#ffce00" d="M0 320h640v160H0z" />
          </svg>
        );
      case 'es':
      case 'spanish':
      case 'spain':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#c60b1e" d="M0 0h640v480H0z" />
            <path fill="#ffc400" d="M0 120h640v240H0z" />
            <circle cx="160" cy="240" r="36" fill="#c60b1e" opacity="0.8" />
          </svg>
        );
      case 'fr':
      case 'french':
      case 'france':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#002654" d="M0 0h213.3v480H0z" />
            <path fill="#FFF" d="M213.3 0h213.4v480H213.3z" />
            <path fill="#CE1126" d="M426.7 0H640v480H426.7z" />
          </svg>
        );
      case 'it':
      case 'italian':
      case 'italy':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#009246" d="M0 0h213.3v480H0z" />
            <path fill="#FFF" d="M213.3 0h213.4v480H213.3z" />
            <path fill="#CE2B37" d="M426.7 0H640v480H426.7z" />
          </svg>
        );
      case 'pt':
      case 'portuguese':
      case 'portugal':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#046a38" d="M0 0h256v480H0z" />
            <path fill="#da291c" d="M256 0h384v480H256z" />
            <circle cx="256" cy="240" r="48" fill="#ffcd00" />
          </svg>
        );
      case 'nl':
      case 'dutch':
      case 'netherlands':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#ae1c28" d="M0 0h640v160H0z" />
            <path fill="#FFF" d="M0 160h640v160H0z" />
            <path fill="#21468b" d="M0 320h640v160H0z" />
          </svg>
        );
      case 'ua':
      case 'ukrainian':
      case 'ukraine':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#0057b7" d="M0 0h640v240H0z" />
            <path fill="#ffd700" d="M0 240h640v240H0z" />
          </svg>
        );
      case 'cz':
      case 'czech':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#FFF" d="M0 0h640v240H0z" />
            <path fill="#d7141a" d="M0 240h640v240H0z" />
            <path fill="#11457e" d="m0 0 320 240L0 480z" />
          </svg>
        );
      case 'jp':
      case 'japanese':
      case 'japan':
        return (
          <svg viewBox="0 0 640 480" className="w-full h-full object-cover">
            <path fill="#FFF" d="M0 0h640v480H0z" />
            <circle cx="320" cy="240" r="120" fill="#bc002d" />
          </svg>
        );
      default:
        // Default international flag globe representation
        return (
          <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-[10px] text-white font-mono font-bold">
            {code.toUpperCase().slice(0, 2)}
          </div>
        );
    }
  };

  return (
    <span
      className={`inline-block overflow-hidden rounded-[3px] shrink-0 align-middle ${sizeClasses[size]} ${borderClass} ${className}`}
      title={country}
    >
      {renderSVG()}
    </span>
  );
};
