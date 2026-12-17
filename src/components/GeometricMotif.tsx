import type { MotifVariant } from "@/data/apps";

interface GeometricMotifProps {
  variant: MotifVariant;
  className?: string;
}

export function GeometricMotif({
  variant,
  className = "w-full h-full",
}: GeometricMotifProps) {
  switch (variant) {
    case "horizon-stripes":
      return (
        <svg
          viewBox="0 0 240 240"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="240" height="240" fill="#DC6B41" />
          <rect y="118" width="240" height="122" fill="#6E2E1D" />
          {/* Upper Sun */}
          <path
            d="M44 118C44 76.0264 78.0264 42 120 42C161.974 42 196 76.0264 196 118H44Z"
            fill="#FAF0DC"
          />
          {/* Striped Lower Sun Reflection */}
          {[126, 134, 142, 150, 158, 166, 174, 182, 190].map((y, idx) => {
            const dy = y - 118;
            const halfW = Math.sqrt(Math.max(0, 76 * 76 - dy * dy));
            return (
              <rect
                key={idx}
                x={120 - halfW}
                y={y}
                width={halfW * 2}
                height={3.2}
                fill="#FAF0DC"
                opacity={0.92 - idx * 0.05}
              />
            );
          })}
        </svg>
      );

    case "concentric-arcs":
      return (
        <svg
          viewBox="0 0 240 240"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="240" height="240" fill="#F4C7A1" />
          <circle cx="120" cy="110" r="68" fill="#DC6B41" />
          <circle
            cx="120"
            cy="110"
            r="84"
            stroke="#FAF0DC"
            strokeWidth="1.5"
            opacity="0.8"
          />
          <circle
            cx="120"
            cy="110"
            r="102"
            stroke="#FAF0DC"
            strokeWidth="1.2"
            opacity="0.6"
          />
          <circle
            cx="120"
            cy="110"
            r="120"
            stroke="#6E2E1D"
            strokeWidth="1"
            opacity="0.35"
          />
          {/* Geometric Dune */}
          <path d="M0 240L88 158L152 212L240 164V240H0Z" fill="#FAF0DC" />
          <path d="M88 158L128 240H0L88 158Z" fill="#6E2E1D" opacity="0.82" />
        </svg>
      );

    case "pyramid-mirror":
      return (
        <svg
          viewBox="0 0 240 240"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="240" height="148" fill="#6E2E1D" />
          <rect y="148" width="240" height="92" fill="#DC6B41" />
          {/* Upper Cream Pyramid */}
          <polygon points="120,98 164,148 76,148" fill="#FAF0DC" />
          <polygon points="120,98 164,148 120,148" fill="#F4C7A1" />
          {/* Lower Reflected Pyramid */}
          <polygon
            points="120,198 164,148 76,148"
            fill="#6E2E1D"
            opacity="0.72"
          />
          <line
            x1="0"
            y1="148"
            x2="240"
            y2="148"
            stroke="#FAF0DC"
            strokeWidth="1.2"
            opacity="0.55"
          />
        </svg>
      );

    case "crescent-dune":
      return (
        <svg
          viewBox="0 0 240 240"
          className={className}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect width="240" height="240" fill="#FAF0DC" />
          <circle cx="136" cy="118" r="76" fill="#F4C7A1" />
          <circle cx="146" cy="130" r="46" fill="#FAF0DC" />
          {/* Sweeping Sunset Wave */}
          <path
            d="M0 198C62 198 96 150 162 140C198 135 224 142 240 150V240H0V198Z"
            fill="#DC6B41"
          />
          <path
            d="M0 194C64 192 104 140 176 132C206 129 226 134 240 142"
            stroke="#6E2E1D"
            strokeWidth="1.5"
          />
        </svg>
      );
  }
}
