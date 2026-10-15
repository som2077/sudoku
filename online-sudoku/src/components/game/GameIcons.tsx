import React from "react";

/**
 * High-definition 3D styled icons with gradients, shadows and specular highlights
 * designed specifically for Sudoku King HUD and gameplay.
 */

export function CalendarIcon3D({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="cal-base"
          x1="0"
          y1="6"
          x2="32"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#e2e8f0" />
        </linearGradient>
        <linearGradient
          id="cal-header"
          x1="0"
          y1="4"
          x2="32"
          y2="13"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#38bdf8" />
          <stop offset="0.4" stopColor="#2563eb" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <filter id="cal-glow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow
            dx="0"
            dy="1.5"
            stdDeviation="1"
            floodColor="#000"
            floodOpacity="0.3"
          />
        </filter>
      </defs>
      <g filter="url(#cal-glow)">
        {/* Calendar white base */}
        <rect x="3" y="6" width="26" height="23" rx="5" fill="url(#cal-base)" />
        {/* Header ribbon */}
        <path
          d="M3 11C3 8.23858 5.23858 6 8 6H24C26.7614 6 29 8.23858 29 11V13H3V11Z"
          fill="url(#cal-header)"
        />
        {/* Wire binder rings */}
        <rect
          x="7"
          y="3"
          width="3.2"
          height="5.5"
          rx="1.6"
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="0.8"
        />
        <rect
          x="21.8"
          y="3"
          width="3.2"
          height="5.5"
          rx="1.6"
          fill="#cbd5e1"
          stroke="#475569"
          strokeWidth="0.8"
        />
        {/* Grid dots */}
        <circle cx="9" cy="18" r="1.6" fill="#3b82f6" />
        <circle cx="16" cy="18" r="1.6" fill="#3b82f6" />
        <circle cx="23" cy="18" r="1.6" fill="#3b82f6" />
        <circle cx="9" cy="24" r="1.6" fill="#94a3b8" />
        <circle cx="16" cy="24" r="1.6" fill="#f43f5e" />
        <circle cx="23" cy="24" r="1.6" fill="#94a3b8" />
      </g>
    </svg>
  );
}

export function ZapIcon3D({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="zap-grad"
          x1="6"
          y1="2"
          x2="26"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fef08a" />
          <stop offset="0.4" stopColor="#facc15" />
          <stop offset="1" stopColor="#eab308" />
        </linearGradient>
        <filter id="zap-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="1"
            stdDeviation="1.5"
            floodColor="#ca8a04"
            floodOpacity="0.5"
          />
        </filter>
      </defs>
      <path
        filter="url(#zap-glow)"
        d="M17.5 2L5 17H15L13.5 30L27 13H16.5L17.5 2Z"
        fill="url(#zap-grad)"
        stroke="#ca8a04"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      {/* Specular highlight */}
      <path
        d="M16 5L8 16H14L13.5 21L19 14H15.5L16 5Z"
        fill="white"
        fillOpacity="0.5"
      />
    </svg>
  );
}

export function HeartIcon3D({
  hasMistakes = false,
  className = "h-4 w-4",
}: {
  hasMistakes?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="heart-pass"
          x1="4"
          y1="3"
          x2="28"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#6ee7b7" />
          <stop offset="0.4" stopColor="#10b981" />
          <stop offset="1" stopColor="#047857" />
        </linearGradient>
        <linearGradient
          id="heart-fail"
          x1="4"
          y1="3"
          x2="28"
          y2="29"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fda4af" />
          <stop offset="0.3" stopColor="#f43f5e" />
          <stop offset="1" stopColor="#be123c" />
        </linearGradient>
        <filter id="heart-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="1.5"
            stdDeviation="1.5"
            floodColor={hasMistakes ? "#e11d48" : "#059669"}
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <path
        filter="url(#heart-glow)"
        d="M16 28C16 28 3 19.5 3 10.5C3 6.35786 6.35786 3 10.5 3C12.8596 3 14.9458 4.0921 16 5.8C17.0542 4.0921 19.1404 3 21.5 3C25.6421 3 29 6.35786 29 10.5C29 19.5 16 28 16 28Z"
        fill={hasMistakes ? "url(#heart-fail)" : "url(#heart-pass)"}
      />
      {/* Specular highlight */}
      <path
        d="M7.5 9C7.5 6.5 9.5 5 11.5 5C10 5.5 8.5 7 8.5 9.5C8.5 10.5 9 11.5 10 12.5C8.5 11 7.5 10 7.5 9Z"
        fill="white"
        fillOpacity="0.6"
      />
    </svg>
  );
}

export function TrophyIcon3D({
  className = "h-4 w-4",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="trophy-gold"
          x1="4"
          y1="2"
          x2="28"
          y2="24"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#fef08a" />
          <stop offset="0.3" stopColor="#facc15" />
          <stop offset="0.7" stopColor="#eab308" />
          <stop offset="1" stopColor="#b45309" />
        </linearGradient>
        <linearGradient
          id="trophy-base"
          x1="8"
          y1="24"
          x2="24"
          y2="30"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#78350f" />
          <stop offset="1" stopColor="#451a03" />
        </linearGradient>
        <filter id="trophy-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="1.5"
            stdDeviation="1.5"
            floodColor="#eab308"
            floodOpacity="0.45"
          />
        </filter>
      </defs>
      <g filter="url(#trophy-glow)">
        {/* Handles */}
        <path
          d="M7 6C4 6 3 9 3 12C3 15 6 17 9 17"
          stroke="url(#trophy-gold)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <path
          d="M25 6C28 6 29 9 29 12C29 15 26 17 23 17"
          stroke="url(#trophy-gold)"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Cup body */}
        <path
          d="M7 4H25V12C25 17 21 21 16 21C11 21 7 17 7 12V4Z"
          fill="url(#trophy-gold)"
        />
        {/* Stem */}
        <rect x="14" y="21" width="4" height="4" fill="url(#trophy-gold)" />
        {/* Pedestal Base */}
        <rect
          x="9"
          y="25"
          width="14"
          height="4.5"
          rx="1.5"
          fill="url(#trophy-base)"
          stroke="#ca8a04"
          strokeWidth="0.8"
        />
        {/* Specular Highlight */}
        <path
          d="M9 6H12V14C11 13 9 11 9 9V6Z"
          fill="white"
          fillOpacity="0.45"
        />
      </g>
    </svg>
  );
}

export function TimerIcon3D({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient
          id="timer-rim"
          x1="4"
          y1="4"
          x2="28"
          y2="28"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60a5fa" />
          <stop offset="0.5" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient
          id="timer-face"
          x1="6"
          y1="6"
          x2="26"
          y2="26"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#1e293b" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <filter id="timer-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow
            dx="0"
            dy="1.5"
            stdDeviation="1.5"
            floodColor="#3b82f6"
            floodOpacity="0.4"
          />
        </filter>
      </defs>
      <g filter="url(#timer-glow)">
        {/* Top button */}
        <rect x="14" y="2" width="4" height="3" rx="1" fill="#cbd5e1" />
        {/* Outer Ring */}
        <circle cx="16" cy="17" r="12" fill="url(#timer-rim)" />
        {/* Inner Dial Face */}
        <circle cx="16" cy="17" r="9.5" fill="url(#timer-face)" />
        {/* Ticks */}
        <line
          x1="16"
          y1="9"
          x2="16"
          y2="10.5"
          stroke="#94a3b8"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line
          x1="16"
          y1="23.5"
          x2="16"
          y2="25"
          stroke="#94a3b8"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line
          x1="8"
          y1="17"
          x2="9.5"
          y2="17"
          stroke="#94a3b8"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <line
          x1="22.5"
          y1="17"
          x2="24"
          y2="17"
          stroke="#94a3b8"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        {/* Clock Hands */}
        <line
          x1="16"
          y1="17"
          x2="16"
          y2="11.5"
          stroke="#38bdf8"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <line
          x1="16"
          y1="17"
          x2="20"
          y2="17"
          stroke="#60a5fa"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Center pin */}
        <circle cx="16" cy="17" r="1.5" fill="#f8fafc" />
      </g>
    </svg>
  );
}
