'use client';

export default function GovLoader({
  text = 'मार्गदृष्टि पोर्टल लोड हो रहा है / Loading Portal…',
  size = 'md'
}: {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const dim = size === 'sm' ? 'h-16 w-16' : size === 'lg' ? 'h-28 w-28' : 'h-20 w-20';

  return (
    <div className="flex flex-col items-center justify-center p-6 space-y-3" role="status" aria-live="polite">
      {/* Outer container */}
      <div className={`relative ${dim} flex items-center justify-center`}>
        {/* Continuous rotating tri-color outer ring */}
        <svg
          className="absolute inset-0 h-full w-full animate-spin"
          viewBox="0 0 100 100"
          style={{ animationDuration: '1.4s' }}
        >
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="3.5"
          />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="url(#namasteGradient)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="95 195"
          />
          <defs>
            <linearGradient id="namasteGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ea580c" />
              <stop offset="50%" stopColor="#0b2545" />
              <stop offset="100%" stopColor="#15803d" />
            </linearGradient>
          </defs>
        </svg>

        {/* Ashoka Chakra scaled to completely fill the inside of the ring */}
        <div className="w-[72%] h-[72%] flex items-center justify-center text-[#0b2545] select-none drop-shadow-sm">
          <svg
            viewBox="0 0 100 100"
            fill="currentColor"
            className="w-full h-full"
            aria-hidden="true"
          >
            {/* Outer rim of Chakra */}
            <circle cx="50" cy="50" r="46" fill="none" stroke="currentColor" strokeWidth="5" />
            {/* Center hub */}
            <circle cx="50" cy="50" r="7.5" fill="currentColor" />
            {/* 24 Authentic Spokes & Beads */}
            {[...Array(24)].map((_, i) => (
              <g key={i} transform={`rotate(${i * 15} 50 50)`}>
                <line
                  x1="50"
                  y1="50"
                  x2="50"
                  y2="6"
                  stroke="currentColor"
                  strokeWidth="2.2"
                />
                <circle
                  cx="50"
                  cy="6.5"
                  r="1.9"
                  fill="currentColor"
                  transform="rotate(7.5 50 50)"
                />
              </g>
            ))}
          </svg>
        </div>
      </div>

      {/* Official Government Loading Text */}
      {text && (
        <div className="text-center space-y-0.5">
          <p className="text-xs font-bold text-[#0b2545] tracking-wide">{text}</p>
          <p className="text-[10px] text-slate-500 font-medium">कृपया प्रतीक्षा करें · Please wait</p>
        </div>
      )}
    </div>
  );
}