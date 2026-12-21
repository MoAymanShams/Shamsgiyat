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
        }}
      >
        <div
          style={{
            maxWidth: "480px",
            textAlign: "center",
            border: "1px solid rgba(110,46,29,0.18)",
            borderRadius: "24px",
            padding: "40px 32px",
            backgroundColor: "rgba(244,228,200,0.45)",
          }}
        >
          <p
            style={{
              fontFamily: "monospace",
              fontSize: "12px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#DC6B41",
              margin: "0 0 12px",
            }}
          >
            Shamsgiyat
          </p>
          <h1 style={{ fontSize: "28px", fontWeight: 500, margin: "0 0 12px" }}>
            Something went wrong
          </h1>
          <p
            style={{
              fontSize: "15px",
              lineHeight: 1.6,
              color: "#6E2E1D",
              margin: "0 0 24px",
            }}
          >
            A critical error occurred. Please reload or try again in a moment.
          </p>
          {error.digest && (
            <p
              style={{
                fontFamily: "monospace",
                fontSize: "11px",
                color: "#7A4C3C",
                margin: "0 0 20px",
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
              padding: "12px 24px",
              fontSize: "14px",
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
