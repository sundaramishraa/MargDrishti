'use client';

import { useEffect, useState } from 'react';

export function AshokaEmblem({ className = 'h-10 w-auto' }: { className?: string }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const checkDark = () => {
      const darkActive =
        document.documentElement.classList.contains('dark') ||
        document.body.classList.contains('dark');
      setIsDark(darkActive);
    };

    checkDark();

    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  return (
    <img
      src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
      alt="Ashoka Emblem"
      className={`${className} object-contain transition-all duration-200`}
      style={{
        filter: isDark ? 'brightness(0) invert(1)' : 'none',
      }}
    />
  );
}

export function MargDrishtiLogo({ className = 'h-10 w-auto' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 50"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      aria-label="MargDrishti मार्गDrishti Logo"
    >
      {/* Road Perspective Icon with AI Eye / Aperture */}
      <g transform="translate(4, 5)">
        {/* Outer shield/lens */}
        <rect x="0" y="0" width="40" height="40" rx="8" fill="#0b2545" />
        {/* Road perspective converging */}
        <path d="M8 36 L16 10 L24 10 L32 36 Z" fill="#12355b" opacity="0.9" />
        {/* Center yellow divider dashed */}
        <line x1="20" y1="12" x2="20" y2="18" stroke="#ea580c" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="20" y1="23" x2="20" y2="33" stroke="#ea580c" strokeWidth="2.8" strokeLinecap="round" />
        {/* AI Target scan arc */}
        <circle cx="20" cy="20" r="14" fill="none" stroke="#f97316" strokeWidth="1.5" strokeDasharray="3 3" />
        {/* Target dot */}
        <circle cx="20" cy="20" r="2.5" fill="#15803d" />
      </g>
      {/* Brand typography */}
      <g transform="translate(52, 24)">
        <text
          x="0"
          y="0"
          fill="#0077B6"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight="800"
          fontSize="20"
          letterSpacing="-0.5"
        >
          मार्ग<tspan fill="#ea580c">Drishti</tspan>
        </text>
        <text
          x="1"
          y="15"
          fill="#64748b"
          fontFamily="'Noto Sans Devanagari', system-ui, sans-serif"
          fontWeight="600"
          fontSize="11"
          letterSpacing="0.3"
        > Delhi NCR
        </text>
      </g>
    </svg>
  );
}