"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#FAF0DC",
          color: "#2E130B",
          fontFamily: "system-ui, -apple-system, sans-serif",
          padding: "24px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Ambient radial glow */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse 56% 48% at 50% 38%, rgba(244,199,161,0.45) 0%, rgba(220,107,65,0.16) 36%, transparent 72%)",
          }}
        />

        {/* Drifted orbital ellipses */}
        <svg
          viewBox="0 0 1440 820"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            pointerEvents: "none",
          }}
        >
          <g fill="none">
            <ellipse
              cx="720"
              cy="355"
              rx="460"
              ry="150"
              transform="rotate(-9 720 355)"
              stroke="rgba(168,72,42,0.28)"
              strokeWidth="1.2"
              strokeDasharray="6 8"
            />
            <ellipse
              cx="720"
              cy="355"
              rx="340"
              ry="112"
              transform="rotate(6 720 355)"
              stroke="rgba(168,72,42,0.16)"
              strokeWidth="1"
            />
          </g>
          <circle cx="945" cy="232" r="5" fill="#C8562E" opacity="0.82" />
        </svg>

        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: "560px",
            textAlign: "center",
          }}
        >
          <p
            style={{
              fontFamily: "monospace",
              fontSize: "11px",
              letterSpacing: "0.32em",
              textTransform: "uppercase",
              color: "#C8562E",
              margin: "0 0 12px",
            }}
          >
            Signal Interrupted
          </p>

          <div
            dir="ltr"
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "clamp(5.5rem, 16vw, 12rem)",
              fontWeight: 300,
              lineHeight: 0.82,
              letterSpacing: "-0.04em",
              color: "#2E130B",
              margin: "0 0 18px",
            }}
          >
            500
          </div>

          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontSize: "clamp(1.75rem, 4vw, 2.75rem)",
              fontWeight: 500,
              lineHeight: 1.16,
              margin: "0 0 14px",
              color: "#2E130B",
            }}
          >
            Temporary orbital drift
          </h1>

          <p
            style={{
              fontSize: "15px",
              lineHeight: 1.65,
              color: "#6E2E1D",
              margin: "0 auto 24px",
              maxWidth: "420px",
            }}
          >
            A critical issue interrupted this instrument. Recalibrate and try
            again in a moment.
          </p>

          {error.digest && (
            <p
              style={{
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#7A4C3C",
                margin: "0 0 22px",
              }}
            >
              Ref: {error.digest}
            </p>
          )}

          <button
            type="button"
            onClick={() => reset()}
            style={{
              backgroundColor: "#2E130B",
              color: "#FAF0DC",
              border: "none",
              borderRadius: "9999px",
              padding: "12px 28px",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Recalibrate
          </button>
        </div>
      </body>
    </html>
  );
}
