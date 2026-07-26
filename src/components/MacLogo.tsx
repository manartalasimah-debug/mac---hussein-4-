import React from 'react';

interface MacLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const MacLogo: React.FC<MacLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  const sizeMap = {
    sm: { icon: 'w-10 h-12', text: 'text-[9px]', company: 'text-xs' },
    md: { icon: 'w-14 h-16', text: 'text-[10px]', company: 'text-sm' },
    lg: { icon: 'w-20 h-24', text: 'text-xs', company: 'text-lg' },
    xl: { icon: 'w-28 h-32', text: 'text-sm', company: 'text-2xl' },
  };

  const currentSize = sizeMap[size];

  return (
    <div className={`flex flex-col items-center justify-center text-center ${className}`}>
      {/* High precision exact MAC Monogram Emblem matching user image */}
      <div className={`relative ${currentSize.icon} flex items-center justify-center`}>
        <svg
          viewBox="0 0 100 130"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full drop-shadow-sm"
        >
          {/* Top horizontal roof bar of A */}
          <line x1="30" y1="18" x2="70" y2="18" stroke="#D86322" strokeWidth="7" strokeLinecap="square" />

          {/* Letter A Left & Right Legs */}
          <line x1="36" y1="18" x2="33" y2="72" stroke="#D86322" strokeWidth="7" strokeLinecap="square" />
          <line x1="64" y1="18" x2="67" y2="72" stroke="#D86322" strokeWidth="7" strokeLinecap="square" />

          {/* Letter A Middle Horizontal Crossbar */}
          <line x1="34" y1="46" x2="66" y2="46" stroke="#D86322" strokeWidth="7" strokeLinecap="square" />

          {/* Letter M Central V-Shape Dip */}
          <path
            d="M20 52 L50 94 L80 52"
            stroke="#D86322"
            strokeWidth="7"
            strokeLinecap="square"
            strokeLinejoin="miter"
            fill="none"
          />

          {/* Letter M Left Outer Leg, Bottom Foot, Inner Stem */}
          <path
            d="M20 52 L16 116 H32 V84"
            stroke="#D86322"
            strokeWidth="7"
            strokeLinecap="square"
            strokeLinejoin="miter"
            fill="none"
          />

          {/* Letter M Right Outer Leg, Bottom Foot, Inner Stem */}
          <path
            d="M80 52 L84 116 H68 V84"
            stroke="#D86322"
            strokeWidth="7"
            strokeLinecap="square"
            strokeLinejoin="miter"
            fill="none"
          />
        </svg>
      </div>

      {showText && (
        <div className="mt-1 flex flex-col items-center leading-tight">
          <span className={`font-black tracking-widest text-[#D86322] uppercase ${currentSize.company}`}>
            MAC
          </span>
          <span className={`font-black tracking-wider text-zinc-800 dark:text-zinc-200 uppercase ${currentSize.text}`}>
            ENG. HUSSEIN
          </span>
        </div>
      )}
    </div>
  );
};


