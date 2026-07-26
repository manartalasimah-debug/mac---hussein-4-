import React from 'react';

interface WingedHLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
  useGradient?: boolean;
}

export const WingedHLogo: React.FC<WingedHLogoProps> = ({
  className = '',
  size = 'md',
  color = 'currentColor',
  useGradient = false,
}) => {
  const sizeMap = {
    sm: 'w-12 h-6',
    md: 'w-24 h-12',
    lg: 'w-36 h-18',
    xl: 'w-48 h-24',
  };

  const selectedSize = sizeMap[size] || className;
  const gradientId = React.useId();

  const fillStyle = useGradient ? `url(#${gradientId})` : color;

  return (
    <svg
      viewBox="0 0 800 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${selectedSize} ${className}`}
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f97316" />
          <stop offset="50%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Central High-End Serif Letter H */}
      <text
        x="400"
        y="170"
        fontSize="110"
        fontFamily="Georgia, 'Times New Roman', 'Playfair Display', serif"
        fontWeight="bold"
        textAnchor="middle"
        dominantBaseline="central"
        fill={fillStyle}
        letterSpacing="-1"
      >
        H
      </text>

      {/* LEFT WING FEATHERS & ELEGANT INNER SWOOSH */}
      <g fill={fillStyle}>
        {/* Inner swoosh framing left of H */}
        <path d="M 358 198 C 328 185 320 148 335 118 C 346 96 364 84 384 74 C 350 78 326 100 316 128 C 306 156 320 188 352 210 Z" />

        {/* Primary Feathers (Outward sweeping arcs) */}
        <path d="M 322 152 C 250 105 160 52 40 92 C 120 115 202 138 310 170 Z" />
        <path d="M 315 162 C 242 118 152 70 42 118 C 118 132 196 152 303 178 Z" />
        <path d="M 308 171 C 234 130 148 90 46 142 C 120 148 192 165 296 186 Z" />
        <path d="M 302 179 C 226 140 142 110 56 166 C 126 168 190 178 288 193 Z" />
        <path d="M 296 186 C 218 152 140 132 72 188 C 134 184 192 188 280 199 Z" />
        <path d="M 290 192 C 212 162 142 152 94 208 C 146 198 196 196 272 204 Z" />
        <path d="M 283 198 C 206 172 148 170 120 225 C 160 210 202 204 263 208 Z" />
        <path d="M 274 204 C 206 184 160 186 144 240 C 176 224 212 214 254 212 Z" />
      </g>

      {/* RIGHT WING FEATHERS & ELEGANT INNER SWOOSH (Symmetrically Mirrored) */}
      <g fill={fillStyle}>
        {/* Inner swoosh framing right of H */}
        <path d="M 442 198 C 472 185 480 148 465 118 C 454 96 436 84 416 74 C 450 78 474 100 484 128 C 494 156 480 188 448 210 Z" />

        {/* Primary Feathers (Outward sweeping arcs) */}
        <path d="M 478 152 C 550 105 640 52 760 92 C 680 115 598 138 490 170 Z" />
        <path d="M 485 162 C 558 118 648 70 758 118 C 682 132 604 152 497 178 Z" />
        <path d="M 492 171 C 566 130 652 90 754 142 C 680 148 608 165 504 186 Z" />
        <path d="M 498 179 C 574 140 658 110 744 166 C 674 168 610 178 512 193 Z" />
        <path d="M 504 186 C 582 152 660 132 728 188 C 666 184 608 188 520 199 Z" />
        <path d="M 510 192 C 588 162 658 152 706 208 C 654 198 604 196 528 204 Z" />
        <path d="M 517 198 C 594 172 652 170 680 225 C 640 210 598 204 537 208 Z" />
        <path d="M 526 204 C 594 184 640 186 656 240 C 624 224 588 214 546 212 Z" />
      </g>
    </svg>
  );
};

