"use client";

interface SolarTextReelProps {
  text: string;
  mode: "words" | "chars";
  scramble?: boolean;
  className?: string;
}

const LATIN_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789◈✦";
const ARABIC_REEL_TOKENS = ["شمس", "ظل", "مدار", "نور", "أفق", "كسوف"];

function pickGlyph(seed: number, step: number): string {
  return LATIN_GLYPHS[(seed * 7 + step * 13) % LATIN_GLYPHS.length];
}

function pickArabicToken(seed: number, step: number): string {
  return ARABIC_REEL_TOKENS[(seed * 3 + step * 5) % ARABIC_REEL_TOKENS.length];
}

/**
 * Industry-standard `slot-text` / `react-slot-counter` technique:
 * - Invisible sizer keeps the EXACT natural width & kerning of every glyph/word.
 * - Absolute vertical reel strip rolls 3 decoy items -> final item via GPU translate3d(0, -75%, 0).
 * - Normal mode renders plain text directly (zero extra DOM).
 */
export function SolarTextReel({
  text,
  mode,
  scramble = false,
  className = "",
}: SolarTextReelProps) {
  if (!scramble) {
    return <span className={className}>{text}</span>;
  }

  if (mode === "words") {
    const words = text.split(" ");
    return (
      <span key={text} className={className}>
        {words.map((word, idx) => {
          const stack = [
            pickArabicToken(idx, 1),
            pickArabicToken(idx, 2),
            pickArabicToken(idx, 3),
            word,
          ];
          return (
            <span
              key={`${idx}-${word}`}
              className="relative inline-block overflow-hidden align-top px-[0.14em] -mx-[0.14em] pt-[0.06em] -mt-[0.06em] pb-[0.42em] -mb-[0.42em]"
            >
              {/* Invisible sizer preserves exact natural Arabic word width */}
              <span aria-hidden="true" className="invisible whitespace-nowrap">
                {word}
              </span>
              {/* Absolute rolling strip (equal-height slots so -75% lands pixel-perfectly) */}
              <span
                style={{ animationDelay: `${Math.min(idx, 10) * 55}ms` }}
                className="reel-strip-anim absolute inset-x-0 -top-[0.19em] flex flex-col items-center"
              >
                {stack.map((item, sIdx) => (
                  <span
                    key={sIdx}
                    className="block whitespace-nowrap pt-[0.25em] pb-[0.55em]"
                    aria-hidden={sIdx < 3}
                  >
                    {item}
                  </span>
                ))}
              </span>
              {idx < words.length - 1 ? "\u00A0" : ""}
            </span>
          );
        })}
      </span>
    );
  }

  let charCounter = 0;
  const words = text.split(" ");

  return (
    <span key={text} className={className}>
      {words.map((word, wIdx) => (
        <span key={`${wIdx}-${word}`} className="inline-flex whitespace-nowrap">
          {Array.from(word).map((char, cIdx) => {
            const index = charCounter;
            charCounter += 1;
            const isPunct = /[\s.,—·…]/.test(char);
            if (isPunct) {
              return <span key={`${cIdx}-${char}`}>{char}</span>;
            }
            const stack = [
              pickGlyph(index, 1),
              pickGlyph(index, 2),
              pickGlyph(index, 3),
              char,
            ];
            return (
              <span
                key={`${cIdx}-${char}`}
                className="relative inline-block overflow-hidden align-top px-[0.06em] -mx-[0.06em] pb-[0.22em] -mb-[0.22em]"
              >
                {/* Invisible sizer preserves exact Cormorant/Jakarta kerning */}
                <span aria-hidden="true" className="invisible">
                  {char}
                </span>
                {/* Absolute rolling strip */}
                <span
                  style={{ animationDelay: `${Math.min(index, 28) * 20}ms` }}
                  className="reel-strip-anim absolute inset-x-0 top-0 flex flex-col items-center"
                >
                  {stack.map((item, sIdx) => (
                    <span
                      key={sIdx}
                      className="block pb-[0.22em]"
                      aria-hidden={sIdx < 3}
                    >
                      {item}
                    </span>
                  ))}
                </span>
              </span>
            );
          })}
          {wIdx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}
