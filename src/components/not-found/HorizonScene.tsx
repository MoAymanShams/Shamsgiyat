export function HorizonScene() {
  return (
    <div className="relative w-full flex-1 flex flex-col justify-end min-h-[46vh] overflow-hidden">
      {/* Atmospheric sky glow (unified tokens) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[140%]"
        style={{
          background:
            "radial-gradient(ellipse 65% 58% at 50% 96%, var(--nf-glow-core) 0%, var(--nf-glow-mid) 42%, transparent 74%)",
        }}
      />

      {/* Giant orbital rings & setting sun SVG spanning full width */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 h-full w-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="shams-sun-grad" cx="50%" cy="38%" r="62%">
            <stop offset="0%" stopColor="#F4C7A1" stopOpacity="0.98" />
            <stop offset="48%" stopColor="#DC6B41" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#BA4F2C" stopOpacity="0.9" />
          </radialGradient>
          <linearGradient id="shams-ring-fade" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DC6B41" stopOpacity="0.32" />
            <stop offset="75%" stopColor="#DC6B41" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#DC6B41" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="shams-horizon-line" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
            <stop offset="22%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#DC6B41" stopOpacity="0.85" />
            <stop offset="78%" stopColor="currentColor" stopOpacity="0.28" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <clipPath id="above-horizon">
            <rect x="0" y="0" width="1440" height="418" />
          </clipPath>
        </defs>

        {/* Subtle celestial specks */}
        <g className="text-ink-3" fill="currentColor" opacity="0.32">
          <circle cx="180" cy="88" r="1.4" />
          <circle cx="310" cy="146" r="1" />
          <circle cx="430" cy="64" r="1.2" />
          <circle cx="995" cy="72" r="1.3" />
          <circle cx="1140" cy="152" r="1" />
          <circle cx="1275" cy="94" r="1.5" />
          <circle cx="1080" cy="212" r="1" />
          <circle cx="245" cy="224" r="1.1" />
        </g>

        {/* Concentric giant orbital arcs */}
        <g clipPath="url(#above-horizon)" fill="none">
          <circle cx="720" cy="435" r="245" stroke="url(#shams-ring-fade)" strokeWidth="1" />
          <circle cx="720" cy="435" r="355" stroke="url(#shams-ring-fade)" strokeWidth="1" strokeDasharray="3 6" />
          <circle cx="720" cy="435" r="475" stroke="url(#shams-ring-fade)" strokeWidth="0.9" opacity="0.7" />
          <circle cx="720" cy="435" r="610" stroke="url(#shams-ring-fade)" strokeWidth="0.8" opacity="0.45" />
        </g>

        {/* Setting sun disc dipping beneath the horizon */}
        <g clipPath="url(#above-horizon)" className="nf-sun-rise">
          <circle cx="720" cy="462" r="168" fill="url(#shams-sun-grad)" />
          {/* Subtle architectural stripe motif echoing studio identity */}
          <rect x="540" y="392" width="360" height="2" fill="var(--surface-page)" fillOpacity="0.24" />
          <rect x="540" y="405" width="360" height="3.5" fill="var(--surface-page)" fillOpacity="0.34" />
        </g>

        {/* Distant layered dunes/hills on left and right */}
        <path
          d="M0 418 L0 368 Q180 342 360 374 Q510 398 630 418 Z"
          fill="var(--surface-page)"
          fillOpacity="0.65"
        />
        <path
          d="M1440 418 L1440 362 Q1260 338 1070 372 Q920 398 810 418 Z"
          fill="var(--surface-page)"
          fillOpacity="0.65"
        />

        {/* Crisp full-width horizon rule */}
        <line
          x1="0"
          y1="418"
          x2="1440"
          y2="418"
          stroke="url(#shams-horizon-line)"
          strokeWidth="1.5"
          className="text-ink-3 nf-horizon-line"
        />
      </svg>

      {/* Large architectural 404 sitting proudly in the sky above the horizon */}
      <div className="relative z-10 flex flex-col items-center justify-end pb-14 sm:pb-20 px-6">
        <p
          className="nf-fade-up mb-2 font-mono text-[11px] uppercase tracking-[0.34em] text-terracotta/90"
          style={{ animationDelay: "120ms" }}
        >
          SHAMSGIYAT · HORIZON
        </p>
        <div
          aria-hidden="true"
          className="nf-fade-up font-light leading-[0.82] tracking-[-0.04em] text-ink/90"
          style={{
            fontFamily: "var(--font-thmanyah-display), Georgia, serif",
            fontSize: "clamp(6.5rem, 19vw, 15rem)",
            animationDelay: "220ms",
          }}
        >
          404
        </div>
      </div>
    </div>
  );
}

