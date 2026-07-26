import React from 'react';

interface MonogramAMLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  color?: string;
}

export const MonogramAMLogo: React.FC<MonogramAMLogoProps> = ({
  className = '',
  size = 'md',
  color = 'currentColor',
}) => {
  const sizeMap = {
    sm: 'w-6 h-8',
    md: 'w-12 h-16',
    lg: 'w-20 h-26',
    xl: 'w-28 h-36',
  };

  const selectedSize = sizeMap[size] || className;

  return (
    <svg
      viewBox="0 0 300 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${selectedSize} ${className}`}
    >
      {/* 
        Exact Vector Representation of the 'AM' Monogram Logo
      */}
      <g stroke={color} strokeWidth="16" strokeLinecap="square" strokeLinejoin="miter">
        {/* Top Serif / Bar on 'A' */}
        <line x1="95" y1="75" x2="205" y2="75" />

        {/* 'A' Left slanted leg */}
        <line x1="115" y1="75" x2="105" y2="215" />

        {/* 'A' Right slanted leg */}
        <line x1="185" y1="75" x2="195" y2="215" />

        {/* 'A' Crossbar */}
        <line x1="110" y1="148" x2="190" y2="148" />

        {/* 'M' Left peak down to center V and up to right peak */}
        <polyline points="68,155 150,242 232,155" />

        {/* 'M' Left Outer Wall & Foot */}
        <polyline points="68,155 56,305 106,305 106,245" />

        {/* 'M' Right Outer Wall & Foot */}
        <polyline points="232,155 244,305 194,305 194,245" />
      </g>
    </svg>
  );
};
