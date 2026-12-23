"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Eraser, Paintbrush, PenTool, Sparkles, Trash2 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

type DrawTool = "calligraphy" | "brush" | "mandala" | "eraser";

const INK_COLORS = [
  { hex: "#1D5C54", label: "Teal Ink" },
  { hex: "#0F1A2B", label: "Deep Navy" },
  { hex: "#D4A449", label: "Gold Leaf" },
  { hex: "#B43C4A", label: "Crimson" },
  { hex: "#F4F1EA", label: "Chalk" },
];

export function KhayalExperience() {
  const { lang } = useLanguage();
  const isAr = lang === "ar";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const [tool, setTool] = useState<DrawTool>("calligraphy");
  const [inkColor, setInkColor] = useState("#1D5C54");
  const [brushSize, setBrushSize] = useState(14);
  const [darkPaper, setDarkPaper] = useState(false);

  const paperBg = darkPaper ? "#18202C" : "#F3EAD6";
  const gridColor = darkPaper
    ? "rgba(240, 198, 116, 0.08)"
    : "rgba(20, 34, 56, 0.08)";

  const paintBackground = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = paperBg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    const step = 36;
    for (let x = step; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = step; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paintBackground(ctx, canvas.width, canvas.height);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [darkPaper]);

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const drawSegment = (
    ctx: CanvasRenderingContext2D,
    from: { x: number; y: number },
    to: { x: number; y: number }
  ) => {
    const activeColor = tool === "eraser" ? paperBg : inkColor;

    if (tool === "calligraphy") {
      // Simulate a 45-degree Arabic calligraphy chisel nib
      const dx = (brushSize * 0.55) * Math.cos(Math.PI / 4);
      const dy = (brushSize * 0.55) * Math.sin(Math.PI / 4);
      ctx.fillStyle = activeColor;
      ctx.beginPath();
      ctx.moveTo(from.x - dx, from.y + dy);
      ctx.lineTo(from.x + dx, from.y - dy);
      ctx.lineTo(to.x + dx, to.y - dy);
      ctx.lineTo(to.x - dx, to.y + dy);
      ctx.closePath();
      ctx.fill();
      return;
    }

    if (tool === "mandala") {
      const cx = ctx.canvas.width / 2;
      const cy = ctx.canvas.height / 2;
      const slices = 8;
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = Math.max(2, brushSize * 0.45);
      ctx.lineCap = "round";

      for (let i = 0; i < slices; i++) {
        const angle = (i * 2 * Math.PI) / slices;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);

        const fx = from.x - cx;
        const fy = from.y - cy;
        const tx = to.x - cx;
        const ty = to.y - cy;

        ctx.beginPath();
        ctx.moveTo(cx + fx * cos - fy * sin, cy + fx * sin + fy * cos);
        ctx.lineTo(cx + tx * cos - ty * sin, cy + tx * sin + ty * cos);
        ctx.stroke();
      }
      return;
    }

    // Standard smooth brush or eraser
    ctx.strokeStyle = activeColor;
    ctx.lineWidth = tool === "eraser" ? brushSize * 1.6 : brushSize * 0.65;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pos = getCoords(e);
    lastPosRef.current = pos;
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) drawSegment(ctx, pos, { x: pos.x + 0.1, y: pos.y + 0.1 });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !lastPosRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const next = getCoords(e);
    drawSegment(ctx, lastPosRef.current, next);
    lastPosRef.current = next;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPosRef.current = null;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    paintBackground(ctx, canvas.width, canvas.height);
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "khayal-sketch.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const tools: {
    id: DrawTool;
    icon: typeof PenTool;
    ar: string;
    en: string;
  }[] = [
    { id: "calligraphy", icon: PenTool, ar: "قلم الخط العربي", en: "Calligraphy Nib" },
    { id: "brush", icon: Paintbrush, ar: "فرشاة ناعمة", en: "Smooth Brush" },
    { id: "mandala", icon: Sparkles, ar: "ماندالا 8×", en: "8x Mandala" },
    { id: "eraser", icon: Eraser, ar: "ممحاة", en: "Eraser" },
  ];

  return (
    <section
      id="interactive-demo"
      className="scroll-mt-24 rounded-3xl p-6 sm:p-10 space-y-6 backdrop-blur-md"
      style={{
        backgroundColor: "var(--app-glass, var(--app-surface))",
        border: "1px solid var(--app-border)",
      }}
    >
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p
            className="font-mono text-xs uppercase tracking-[0.18em]"
            style={{ color: "var(--app-gold, var(--app-accent))" }}
          >
            {isAr ? "المرسم التجريبي المباشر" : "Interactive Live Canvas"}
          </p>
          <h2
            className="mt-1 text-3xl font-medium"
            style={{ fontFamily: "var(--app-font-display)" }}
          >
            {isAr
              ? "ارسم أو جرّب قلم الخط والمندالا مباشرة"
              : "Sketch with Arabic Calligraphy & Mandala Symmetry"}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {tools.map((item) => {
            const Icon = item.icon;
            const active = tool === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 font-mono text-xs transition-all cursor-pointer"
                style={{
                  backgroundColor: active
                    ? "var(--app-accent)"
                    : "var(--app-bg)",
                  color: active ? "var(--app-bg)" : "var(--app-ink)",
                  border: "1px solid var(--app-border)",
                }}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{isAr ? item.ar : item.en}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            {INK_COLORS.map((c) => (
              <button
                key={c.hex}
                type="button"
                aria-label={c.label}
                onClick={() => {
                  setInkColor(c.hex);
                  window.dispatchEvent(
                    new CustomEvent("shams:khayal-ink", { detail: c.hex })
                  );
                  if (tool === "eraser") setTool("calligraphy");
                }}
                className="h-7 w-7 rounded-full transition-transform cursor-pointer"
                style={{
                  backgroundColor: c.hex,
                  transform: inkColor === c.hex ? "scale(1.18)" : "scale(1)",
                  border:
                    inkColor === c.hex
                      ? "2px solid var(--app-gold, var(--app-accent))"
                      : "1px solid var(--app-border)",
                }}
              />
            ))}
          </div>

          <label className="flex items-center gap-2 font-mono text-xs">
            <span style={{ color: "var(--app-muted)" }}>
              {isAr ? "الحجم" : "Size"}: {brushSize}px
            </span>
            <input
              type="range"
              min={6}
              max={34}
              value={brushSize}
              onChange={(e) => setBrushSize(Number(e.target.value))}
              className="w-24 accent-[var(--app-accent)]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDarkPaper((d) => !d)}
            className="rounded-full px-3.5 py-1.5 font-mono text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--app-bg)",
              color: "var(--app-ink)",
              border: "1px solid var(--app-border)",
            }}
          >
            {darkPaper
              ? isAr
                ? "ورق كتّان فاتح"
                : "Linen Paper"
              : isAr
                ? "ورق داكن"
                : "Dark Paper"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--app-bg)",
              color: "var(--app-ink)",
              border: "1px solid var(--app-border)",
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{isAr ? "مسح" : "Clear"}</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs cursor-pointer"
            style={{
              backgroundColor: "var(--app-accent)",
              color: "var(--app-bg)",
            }}
          >
            <Download className="h-3.5 w-3.5" />
            <span>{isAr ? "حفظ PNG" : "Export PNG"}</span>
          </button>
        </div>
      </div>

      {/* Interactive Canvas */}
      <div
        className="overflow-hidden rounded-2xl shadow-xl"
        style={{ border: "2px solid var(--app-border)" }}
      >
        <canvas
          ref={canvasRef}
          width={960}
          height={420}
          role="img"
          aria-label={
            isAr
              ? "لوحة رسم تفاعلية لتجربة قلم الخط العربي والفرش والمندالا في تطبيق خيال"
              : "Interactive drawing canvas to test Khayal Arabic calligraphy nib, brush, and mandala symmetry"
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-[300px] sm:h-[380px] touch-none cursor-crosshair block"
        />
      </div>
    </section>
  );
}
