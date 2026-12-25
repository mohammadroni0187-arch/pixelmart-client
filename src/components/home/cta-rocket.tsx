/**
 * Decorative launching-rocket illustration for the final home CTA. Pure inline
 * SVG so no external asset or network request is needed.
 */
export function CtaRocket({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 170"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient id="cta-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.55" />
          <stop offset="55%" stopColor="#818cf8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#818cf8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="cta-body" x1="98" y1="30" x2="152" y2="128" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="55%" stopColor="#eef2ff" />
          <stop offset="100%" stopColor="#c7d2fe" />
        </linearGradient>
        <linearGradient id="cta-nose" x1="108" y1="20" x2="142" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f0abfc" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
        <linearGradient id="cta-fin" x1="72" y1="102" x2="108" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="100%" stopColor="#6d28d9" />
        </linearGradient>
        <linearGradient id="cta-fin2" x1="142" y1="100" x2="176" y2="136" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#4338ca" />
        </linearGradient>
        <linearGradient id="cta-flame" x1="124" y1="126" x2="124" y2="168" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#fb923c" />
          <stop offset="100%" stopColor="#ef4444" />
        </linearGradient>
        <radialGradient id="cta-window" cx="0.35" cy="0.3" r="0.75">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="45%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#4338ca" />
        </radialGradient>
      </defs>

      <circle cx="112" cy="88" r="78" fill="url(#cta-glow)" />
      <circle
        cx="112"
        cy="88"
        r="68"
        stroke="white"
        strokeOpacity="0.2"
        strokeDasharray="3 8"
        strokeLinecap="round"
      />
      <path
        d="M14 142C72 154 140 142 208 106"
        stroke="white"
        strokeOpacity="0.2"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      <g transform="rotate(32 128 88)">
        <path
          d="M112 128C104 142 110 154 124 166C136 154 142 142 136 128Z"
          fill="url(#cta-flame)"
        />
        <path
          d="M118 130C114 140 118 148 124 155C130 148 134 140 130 130Z"
          fill="#fef3c7"
          fillOpacity="0.95"
        />
        <path
          d="M106 96C88 100 76 114 72 136C88 133 102 126 110 116Z"
          fill="url(#cta-fin)"
        />
        <path
          d="M142 96C160 100 172 114 176 136C160 133 146 126 138 116Z"
          fill="url(#cta-fin2)"
        />
        <path
          d="M124 14C100 38 92 74 98 112C100 124 108 132 124 138C140 132 148 124 150 112C156 74 148 38 124 14Z"
          fill="url(#cta-body)"
        />
        <path
          d="M124 14C148 38 156 74 150 112C148 124 140 132 124 138L124 14Z"
          fill="#a5b4fc"
          fillOpacity="0.45"
        />
        <path
          d="M124 14C116 24 110 36 106 50C116 44 132 44 142 50C138 36 132 24 124 14Z"
          fill="url(#cta-nose)"
        />
        <path
          d="M99 100C112 106 136 106 149 100"
          stroke="#f0abfc"
          strokeWidth="3"
          strokeLinecap="round"
          strokeOpacity="0.8"
        />
        <circle cx="124" cy="72" r="17" fill="#1e1b4b" />
        <circle
          cx="124"
          cy="72"
          r="17"
          stroke="white"
          strokeOpacity="0.85"
          strokeWidth="3"
        />
        <circle cx="124" cy="72" r="10.5" fill="url(#cta-window)" />
        <circle cx="120" cy="68" r="3.5" fill="white" fillOpacity="0.75" />
      </g>

      <path
        d="M44 44L46.2 49.6L51.8 51.8L46.2 54L44 59.6L41.8 54L36.2 51.8L41.8 49.6L44 44Z"
        fill="#fde68a"
        fillOpacity="0.95"
      />
      <path
        d="M216 34L217.6 38L221.6 39.6L217.6 41.2L216 45.2L214.4 41.2L210.4 39.6L214.4 38L216 34Z"
        fill="white"
        fillOpacity="0.7"
      />
      <path
        d="M210 130L211.4 133.5L214.9 134.9L211.4 136.3L210 139.8L208.6 136.3L205.1 134.9L208.6 133.5L210 130Z"
        fill="#bae6fd"
        fillOpacity="0.85"
      />
      <circle cx="52" cy="118" r="3" fill="#f0abfc" fillOpacity="0.85" />
      <circle cx="194" cy="68" r="2.5" fill="#7dd3fc" fillOpacity="0.9" />
    </svg>
  );
}
