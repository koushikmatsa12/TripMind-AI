import React from 'react';

interface HotAirBalloonProps {
  className?: string;
  variant?: 'golden' | 'emerald';
}

export const HotAirBalloon: React.FC<HotAirBalloonProps> = ({
  className = '',
  variant = 'golden',
}) => {
  const isGolden = variant === 'golden';

  return (
    <svg
      viewBox="0 0 400 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
    >
      <defs>
        {/* Golden Balloon Gradients */}
        <radialGradient id="balloonGlow" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFF2BD" stopOpacity="0.9" />
          <stop offset="40%" stopColor="#F5BE38" />
          <stop offset="85%" stopColor="#D99718" />
          <stop offset="100%" stopColor="#A86E08" />
        </radialGradient>

        <linearGradient id="goreShadeLeft" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8A580C" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#F5BE38" stopOpacity="0" />
        </linearGradient>

        <linearGradient id="goreShadeRight" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#F5BE38" stopOpacity="0" />
          <stop offset="100%" stopColor="#8A580C" stopOpacity="0.6" />
        </linearGradient>

        <linearGradient id="basketTexture" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A07246" />
          <stop offset="50%" stopColor="#6C4524" />
          <stop offset="100%" stopColor="#4A2D13" />
        </linearGradient>

        {/* Emerald Balloon Gradients */}
        <radialGradient id="emeraldGlow" cx="45%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#BCE3C6" />
          <stop offset="45%" stopColor="#456B4E" />
          <stop offset="90%" stopColor="#25422D" />
          <stop offset="100%" stopColor="#172C1E" />
        </radialGradient>
      </defs>

      {/* Balloon Envelope */}
      <g filter="drop-shadow(0 25px 35px rgba(34, 39, 46, 0.18))">
        {/* Main Tear-Drop Envelope Contour */}
        <path
          d="M200 20
             C305 20, 365 105, 365 210
             C365 295, 260 380, 235 410
             C230 416, 225 422, 222 428
             L178 428
             C175 422, 170 416, 165 410
             C140 380, 35 295, 35 210
             C35 105, 95 20, 200 20 Z"
          fill={isGolden ? "url(#balloonGlow)" : "url(#emeraldGlow)"}
        />

        {/* Vertical Gore Segment Lines & Contours */}
        {/* Outer Left Gore */}
        <path
          d="M200 20 C140 25, 60 110, 60 210 C60 290, 140 375, 185 425 L180 427 C130 375, 48 290, 48 210 C48 108, 130 22, 200 20 Z"
          fill="url(#goreShadeLeft)"
          opacity="0.7"
        />
        {/* Mid Left Gore */}
        <path
          d="M200 20 C165 25, 110 110, 110 210 C110 295, 160 380, 190 427 L185 428 C155 380, 100 295, 100 210 C100 108, 155 22, 200 20 Z"
          fill={isGolden ? "#FFFFFF" : "#FFFFFF"}
          opacity="0.18"
        />
        {/* Inner Left Gore */}
        <path
          d="M200 20 C182 25, 155 110, 155 210 C155 295, 178 385, 195 428 L192 428 C172 385, 147 295, 147 210 C147 108, 175 22, 200 20 Z"
          stroke={isGolden ? "#DF9F1C" : "#27422D"}
          strokeWidth="1.5"
          opacity="0.6"
        />

        {/* Center Seam */}
        <path
          d="M200 20 L200 428"
          stroke={isGolden ? "#FFFFFF" : "#FFFFFF"}
          strokeWidth="2.5"
          opacity="0.3"
        />

        {/* Inner Right Gore */}
        <path
          d="M200 20 C218 25, 245 110, 245 210 C245 295, 222 385, 205 428 L208 428 C228 385, 253 295, 253 210 C253 108, 225 22, 200 20 Z"
          stroke={isGolden ? "#DF9F1C" : "#27422D"}
          strokeWidth="1.5"
          opacity="0.6"
        />
        {/* Mid Right Gore */}
        <path
          d="M200 20 C235 25, 290 110, 290 210 C290 295, 240 380, 210 427 L215 428 C245 380, 300 295, 300 210 C300 108, 245 22, 200 20 Z"
          fill="url(#goreShadeRight)"
          opacity="0.4"
        />
        {/* Outer Right Gore */}
        <path
          d="M200 20 C260 25, 340 110, 340 210 C340 290, 260 375, 215 425 L220 427 C270 375, 352 290, 352 210 C352 108, 270 22, 200 20 Z"
          fill="url(#goreShadeRight)"
          opacity="0.75"
        />

        {/* Atmospheric Sunlight Reflection Highlight on Upper-Left */}
        <ellipse
          cx="145"
          cy="120"
          rx="55"
          ry="75"
          transform="rotate(-20 145 120)"
          fill="#FFFFFF"
          opacity="0.22"
        />

        {/* Burner Collar / Ring */}
        <path
          d="M175 428 L225 428 L221 436 L179 436 Z"
          fill="#4A3412"
          stroke="#2A1B05"
          strokeWidth="1.5"
        />

        {/* Burner Flame Glow */}
        <ellipse cx="200" cy="438" rx="14" ry="6" fill="#FFA928" opacity="0.8" />
        <ellipse cx="200" cy="438" rx="7" ry="3" fill="#FFF2BD" />

        {/* Suspension Rigging Ropes */}
        <line x1="182" y1="436" x2="187" y2="472" stroke="#4A3412" strokeWidth="1.8" />
        <line x1="192" y1="436" x2="192" y2="472" stroke="#4A3412" strokeWidth="1.2" />
        <line x1="208" y1="436" x2="208" y2="472" stroke="#4A3412" strokeWidth="1.2" />
        <line x1="218" y1="436" x2="213" y2="472" stroke="#4A3412" strokeWidth="1.8" />

        {/* Diagonal Cross-Bracing Ropes */}
        <line x1="182" y1="436" x2="213" y2="472" stroke="#6C4524" strokeWidth="0.8" opacity="0.6" />
        <line x1="218" y1="436" x2="187" y2="472" stroke="#6C4524" strokeWidth="0.8" opacity="0.6" />

        {/* Woven Wicker Basket */}
        <g>
          {/* Basket Body */}
          <rect
            x="184"
            y="472"
            width="32"
            height="26"
            rx="4"
            fill="url(#basketTexture)"
            stroke="#2F1C0B"
            strokeWidth="1.5"
          />
          {/* Basket Weave Crosshatch Details */}
          <line x1="184" y1="480" x2="216" y2="480" stroke="#87582B" strokeWidth="1" />
          <line x1="184" y1="488" x2="216" y2="488" stroke="#87582B" strokeWidth="1" />
          <line x1="192" y1="472" x2="192" y2="498" stroke="#3D230D" strokeWidth="1" />
          <line x1="200" y1="472" x2="200" y2="498" stroke="#3D230D" strokeWidth="1" />
          <line x1="208" y1="472" x2="208" y2="498" stroke="#3D230D" strokeWidth="1" />
          {/* Rim Collar */}
          <rect x="182" y="470" width="36" height="4" rx="2" fill="#87582B" stroke="#2F1C0B" strokeWidth="1" />
        </g>
      </g>
    </svg>
  );
};

export const AtmosphericCloud: React.FC<{ className?: string; opacity?: number }> = ({
  className = '',
  opacity = 0.85,
}) => {
  return (
    <svg
      viewBox="0 0 240 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      style={{ opacity }}
    >
      <defs>
        <radialGradient id="cloudGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="60%" stopColor="#FFF9E8" stopOpacity="0.65" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M30 65
           C30 52, 42 42, 56 42
           C60 42, 63 43, 67 45
           C74 30, 91 18, 112 18
           C135 18, 154 32, 159 52
           C164 49, 171 47, 178 47
           C196 47, 210 61, 210 78
           C210 80, 209 82, 209 84
           L28 84
           C29 78, 30 71, 30 65 Z"
        fill="url(#cloudGlow)"
        filter="blur(3px)"
      />
      <ellipse cx="110" cy="55" rx="65" ry="24" fill="#FFFFFF" opacity="0.6" filter="blur(6px)" />
    </svg>
  );
};

