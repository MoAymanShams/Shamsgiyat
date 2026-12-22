"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { usePerformance } from "@/components/PerformanceProvider";
import { isSoftwareWebGL } from "@/lib/webgl";

const waveVertexShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  uniform vec2 uClickOrigin;
  uniform float uClickAge;

  varying vec2 vUv;
  varying float vElevation;
  varying float vMouseGlow;
  varying float vShock;

  void main() {
    vUv = uv;
    vec3 pos = position;

    vec2 normP = vec2(pos.x / 12.0, pos.y / 7.5);

    // 3-Stage Scroll Morphing Weights:
    // Stage 1 (0.0 - 0.30): Wide FM Carrier Sweep
    // Stage 2 (0.30 - 0.72): Chladni Standing Harmonic Resonance
    // Stage 3 (0.72 - 1.00): Converged Beam toward Downloads
    float resonanceMix = smoothstep(0.22, 0.58, uScroll);
    float convergeMix = smoothstep(0.68, 0.98, uScroll);

    float carrierFreq = 1.9 + uScroll * 1.45;
    float w1 = sin(pos.x * 0.68 * carrierFreq + uTime * 1.35) * cos(pos.y * 0.62 - uTime * 0.92);
    float w2 = sin((pos.x * 0.48 - pos.y * 0.55) * 1.65 - uTime * 1.05) * 0.58;

    float radial = length(pos.xy);
    float chladni = (cos(radial * (1.2 + uScroll * 0.55) - uTime * 1.65) +
      sin(pos.x * 0.95) * cos(pos.y * 0.95)) * 0.42;

    // Stage 1 favors wide flank spread; Stage 3 narrows energy toward center axis
    float wideSpread = smoothstep(0.12, 0.95, abs(normP.x)) * 0.75 + 0.55;
    float centerFocus = exp(-pow(normP.x * 2.1, 2.0)) * 1.15 + 0.25;
    float spatialEnv = mix(wideSpread, centerFocus, convergeMix);

    // Electromagnetic mouse field distortion
    vec2 mouseWorld = vec2((uMouse.x - 0.5) * 20.0, (0.5 - uMouse.y) * 11.0);
    float mDist = length(pos.xy - mouseWorld);
    float mouseField = exp(-mDist * 0.42) * sin(mDist * 2.4 - uTime * 4.2) * 0.85;
    vMouseGlow = exp(-mDist * 0.36);

    // Click electromagnetic shockwave ring
    vec2 clickWorld = vec2((uClickOrigin.x - 0.5) * 20.0, (0.5 - uClickOrigin.y) * 11.0);
    float cDist = length(pos.xy - clickWorld);
    float ringRadius = uClickAge * 14.0;
    float shockEnv = exp(-uClickAge * 1.9) * exp(-abs(cDist - ringRadius) * 1.15);
    float shockWave = shockEnv * sin((cDist - ringRadius) * 4.0) * 1.15;
    vShock = shockEnv;

    float baseSignal = mix(w1 + w2 * 0.7, w1 * 0.55 + w2 * 0.45 + chladni, resonanceMix);
    float elevation = baseSignal * 0.54 * spatialEnv + mouseField + shockWave;
    pos.z += elevation;

    vElevation = elevation;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const waveFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uScroll;
  uniform float uIsDark;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;

  varying vec2 vUv;
  varying float vElevation;
  varying float vMouseGlow;
  varying float vShock;

  void main() {
    vec2 gridUv = vUv * vec2(44.0, 28.0);
    vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5);
    float gridLine = 1.0 - smoothstep(0.0, 0.045, min(gridDist.x, gridDist.y));

    float contourDensity = mix(2.5, 3.6, smoothstep(0.25, 0.75, uScroll));
    float contourPhase = fract(vElevation * contourDensity - uTime * 0.16);
    float contourLine = 1.0 - smoothstep(0.0, 0.09, abs(contourPhase - 0.5));

    float microWave = 1.0 - smoothstep(0.0, 0.07, abs(fract(vUv.y * 64.0 + sin(vUv.x * 18.0 + uTime) * 0.5) - 0.5));

    float crest = smoothstep(-0.35, 0.85, vElevation);
    vec3 baseWire = mix(uSecondary, uAccent, crest * 0.78 + vMouseGlow * 0.35 + vShock * 0.6);

    float lineStrength = gridLine * 0.34 + contourLine * 0.64 + microWave * 0.14;

    vec2 centered = vUv - 0.5;
    float edgeVignette = smoothstep(0.04, 0.56, length(centered * vec2(1.25, 0.95)));
    float convergeFocus = 1.0 - smoothstep(0.1, 0.55, abs(centered.x));
    float spatialVis = mix(mix(0.28, 0.96, edgeVignette), mix(0.24, 1.0, convergeFocus), smoothstep(0.7, 1.0, uScroll));

    // Center reading corridor attenuation (~35% calmer behind primary typography)
    float corridorQuiet = mix(0.65, 1.0, smoothstep(0.14, 0.44, abs(centered.x)));
    float visibility = spatialVis * corridorQuiet + vMouseGlow * 0.42 + vShock * 0.65;

    // Drafting Vellum & Copper: balanced contrast in Daylight mode
    float baseAlpha = uIsDark > 0.5 ? 0.52 : 0.42;
    float alpha = clamp(lineStrength * visibility * baseAlpha + vShock * 0.35, 0.0, 0.88);

    gl_FragColor = vec4(baseWire, alpha);
  }
`;

const particleVertexShader = /* glsl */ `
  precision highp float;

  attribute float aPhase;
  attribute float aSpeed;
  uniform float uTime;
  uniform float uScroll;
  uniform float uPixelRatio;

  varying float vGlow;

  void main() {
    vec3 p = position;
    float t = uTime * aSpeed + aPhase;
    p.y += sin(t + p.x * 0.4) * 0.65;
    p.x += cos(t * 0.7 + p.y * 0.3) * 0.45;
    p.z += sin(t * 1.3 + uScroll * 3.14) * 0.8;

    vGlow = 0.45 + 0.55 * sin(t * 2.2);

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = clamp((15.0 * uPixelRatio) / max(1.0, -mvPos.z), 1.5, 6.5);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const particleFragmentShader = /* glsl */ `
  precision highp float;

  uniform vec3 uAccent;
  uniform float uIsDark;
  varying float vGlow;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.08, d);
    float alpha = soft * vGlow * (uIsDark > 0.5 ? 0.75 : 0.55);
    gl_FragColor = vec4(uAccent, alpha);
  }
`;

interface PcbTrace {
  points: { x: number; y: number }[];
  isAccent: boolean;
  speed: number;
  offset: number;
  hasResistor?: boolean;
  label?: string;
}

function buildEdgeTraces(w: number, h: number): PcbTrace[] {
  const traces: PcbTrace[] = [];
  const margin = Math.max(18, Math.min(54, w * 0.032));

  const leftLanes = 6;
  for (let i = 0; i < leftLanes; i++) {
    const yStart = h * (0.1 + i * 0.145);
    const x0 = 0;
    const x1 = margin + (i % 3) * 26;
    const bend = 26 + (i % 2) * 18;
    const x2 = x1 + bend;
    const y2 = yStart + (i % 2 === 0 ? bend : -bend);
    const x3 = x2 + 34 + (i % 3) * 28;
    traces.push({
      points: [
        { x: x0, y: yStart },
        { x: x1, y: yStart },
        { x: x2, y: y2 },
        { x: x3, y: y2 },
      ],
      isAccent: i % 2 === 0,
      speed: 0.24 + (i % 3) * 0.11,
      offset: i * 0.19,
      hasResistor: i % 2 === 1,
      label: ["RF-IN 75Ω", "IF 10.7MHz", "PLL-CLK", "AGC-BUS", "OSC-LO", "VCO-OUT"][i],
    });
  }

  for (let i = 0; i < leftLanes; i++) {
    const yStart = h * (0.14 + i * 0.14);
    const x0 = w;
    const x1 = w - (margin + ((i + 1) % 3) * 26);
    const bend = 26 + (i % 2) * 18;
    const x2 = x1 - bend;
    const y2 = yStart + (i % 2 === 0 ? -bend : bend);
    const x3 = x2 - (36 + (i % 3) * 26);
    traces.push({
      points: [
        { x: x0, y: yStart },
        { x: x1, y: yStart },
        { x: x2, y: y2 },
        { x: x3, y: y2 },
      ],
      isAccent: i % 2 === 1,
      speed: 0.22 + ((i + 1) % 3) * 0.12,
      offset: i * 0.23 + 0.4,
      hasResistor: i % 2 === 0,
      label: ["DAC-L", "DAC-R", "FLAC-BUS", "AAC-320", "GND ⏚", "TX-SYNC"][i],
    });
  }

  traces.push(
    {
      points: [
        { x: w * 0.16, y: 0 },
        { x: w * 0.16, y: 48 },
        { x: w * 0.16 + 34, y: 82 },
        { x: w * 0.24, y: 82 },
      ],
      isAccent: true,
      speed: 0.3,
      offset: 0.12,
      label: "ANT-A",
    },
    {
      points: [
        { x: w * 0.84, y: 0 },
        { x: w * 0.84, y: 52 },
        { x: w * 0.84 - 34, y: 86 },
        { x: w * 0.76, y: 86 },
      ],
      isAccent: false,
      speed: 0.28,
      offset: 0.55,
      label: "ANT-B",
    },
    {
      points: [
        { x: w * 0.12, y: h },
        { x: w * 0.12, y: h - 54 },
        { x: w * 0.12 + 36, y: h - 90 },
        { x: w * 0.22, y: h - 90 },
      ],
      isAccent: false,
      speed: 0.26,
      offset: 0.71,
    },
    {
      points: [
        { x: w * 0.88, y: h },
        { x: w * 0.88, y: h - 54 },
        { x: w * 0.88 - 36, y: h - 90 },
        { x: w * 0.78, y: h - 90 },
      ],
      isAccent: true,
      speed: 0.33,
      offset: 0.33,
    }
  );

  return traces;
}

function samplePolyline(
  pts: { x: number; y: number }[],
  t: number
): { x: number; y: number } {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];

  let total = 0;
  const segLens: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segLens.push(len);
    total += len;
  }
  if (total <= 0.001) return pts[0];

  let target = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < segLens.length; i++) {
    if (target <= segLens[i] || i === segLens.length - 1) {
      const localT = segLens[i] > 0 ? target / segLens[i] : 0;
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * localT,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * localT,
      };
    }
    target -= segLens[i];
  }
  return pts[pts.length - 1];
}

export function RadioWebGLField({ isDark }: { isDark: boolean }) {
  const { mode } = usePerformance();
  const webglContainerRef = useRef<HTMLDivElement>(null);
  const pcbCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    // True minimal mode: zero Three.js/WebGLRenderer initialization
    if (mode === "minimal" || mode === "pending") return;

    const container = webglContainerRef.current;
    const pcbCanvas = pcbCanvasRef.current;
    if (!container || !pcbCanvas) return;

    const pcbCtx = pcbCanvas.getContext("2d");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isBalanced = mode === "balanced";

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isBalanced,
      powerPreference: isBalanced ? "low-power" : "high-performance",
    });
    const softwareRenderer = isSoftwareWebGL(renderer.getContext());
    const staticOnly = reducedMotion || softwareRenderer;
    const maxDpr = isBalanced ? 1.25 : 1.75;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    renderer.setPixelRatio(dpr);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.className = "absolute inset-0 h-full w-full block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      50,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.1,
      100
    );
    camera.position.set(0, -5.2, 10.2);
    camera.lookAt(0, 0.3, 0);

    const isMobile = window.innerWidth < 768;
    const segX = isMobile || isBalanced ? 64 : 128;
    const segY = isMobile || isBalanced ? 44 : 84;

    const planeGeo = new THREE.PlaneGeometry(26, 16, segX, segY);
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uClickOrigin: { value: new THREE.Vector2(0.5, 0.5) },
      uClickAge: { value: 10.0 },
      uIsDark: { value: isDarkRef.current ? 1.0 : 0.0 },
      uAccent: {
        value: new THREE.Color(isDarkRef.current ? "#FF5A1F" : "#B83209"),
      },
      uSecondary: {
        value: new THREE.Color(isDarkRef.current ? "#10B981" : "#0B5E56"),
      },
    };

    const planeMat = new THREE.ShaderMaterial({
      vertexShader: waveVertexShader,
      fragmentShader: waveFragmentShader,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: isDarkRef.current
        ? THREE.AdditiveBlending
        : THREE.NormalBlending,
    });

    const waveMesh = new THREE.Mesh(planeGeo, planeMat);
    scene.add(waveMesh);

    const particleCount = isMobile || isBalanced ? 120 : 320;
    const positions = new Float32Array(particleCount * 3);
    const phases = new Float32Array(particleCount);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.2) * 3.2;
      phases[i] = Math.random() * Math.PI * 2;
      speeds[i] = 0.4 + Math.random() * 0.85;
    }

    const pointsGeo = new THREE.BufferGeometry();
    pointsGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    pointsGeo.setAttribute("aPhase", new THREE.BufferAttribute(phases, 1));
    pointsGeo.setAttribute("aSpeed", new THREE.BufferAttribute(speeds, 1));

    const pointsUniforms = {
      uTime: uniforms.uTime,
      uScroll: uniforms.uScroll,
      uPixelRatio: { value: dpr },
      uIsDark: uniforms.uIsDark,
      uAccent: uniforms.uAccent,
    };

    const pointsMat = new THREE.ShaderMaterial({
      vertexShader: particleVertexShader,
      fragmentShader: particleFragmentShader,
      uniforms: pointsUniforms,
      transparent: true,
      depthWrite: false,
    });

    const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
    scene.add(pointsMesh);

    let traces: PcbTrace[] = [];
    let viaPads: { x: number; y: number; isAccent: boolean }[] = [];
    const syncSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = Math.min(window.devicePixelRatio || 1, maxDpr);

      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      pointsUniforms.uPixelRatio.value = nextDpr;

      pcbCanvas.width = Math.max(1, Math.floor(w * nextDpr));
      pcbCanvas.height = Math.max(1, Math.floor(h * nextDpr));
      pcbCtx?.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);

      traces = buildEdgeTraces(w, h);
      viaPads = traces
        .filter((tr) => tr.points.length > 0)
        .map((tr) => {
          const end = tr.points[tr.points.length - 1];
          return { x: end.x, y: end.y, isAccent: tr.isAccent };
        });
    };

    syncSize();

    const targetMouse = { x: 0.5, y: 0.5, active: false };
    let targetScroll = 0;
    let pulseBoost = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(1, window.innerWidth);
      targetMouse.y = e.clientY / Math.max(1, window.innerHeight);
      targetMouse.active = true;
    };

    const onPointerLeave = () => {
      targetMouse.active = false;
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      targetScroll = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    const triggerShock = (clientX?: number, clientY?: number) => {
      const nx =
        clientX !== undefined
          ? clientX / Math.max(1, window.innerWidth)
          : targetMouse.x;
      const ny =
        clientY !== undefined
          ? clientY / Math.max(1, window.innerHeight)
          : targetMouse.y;
      uniforms.uClickOrigin.value.set(nx, ny);
      uniforms.uClickAge.value = 0.0;
      pulseBoost = 1.0;
    };

    const onWindowClick = (e: MouseEvent) => {
      triggerShock(e.clientX, e.clientY);
    };

    const onCustomPulse = (e: Event) => {
      const detail = (e as CustomEvent<{ x?: number; y?: number }>).detail;
      triggerShock(detail?.x, detail?.y);
    };

    onScroll();
    window.addEventListener("resize", syncSize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("click", onWindowClick, { passive: true });
    window.addEventListener("shams:radio-pulse", onCustomPulse);

    let rafId = 0;
    let lastTime = performance.now();

    const drawPcbOverlay = (elapsed: number) => {
      if (!pcbCtx) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      pcbCtx.clearRect(0, 0, w, h);

      const dark = isDarkRef.current;
      const traceCopper = dark
        ? "rgba(255, 90, 31, 0.24)"
        : "rgba(184, 50, 9, 0.26)";
      const traceEmerald = dark
        ? "rgba(16, 185, 129, 0.22)"
        : "rgba(11, 94, 86, 0.24)";
      const labelColor = dark
        ? "rgba(155, 166, 184, 0.45)"
        : "rgba(62, 68, 78, 0.56)";

      pcbCtx.lineCap = "round";
      pcbCtx.lineJoin = "round";
      pcbCtx.font = "9px monospace";

      for (let i = 0; i < traces.length; i++) {
        const tr = traces[i];
        const pts = tr.points;
        if (pts.length < 2) continue;

        pcbCtx.beginPath();
        pcbCtx.strokeStyle = tr.isAccent ? traceCopper : traceEmerald;
        pcbCtx.lineWidth = 1.25;
        pcbCtx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          pcbCtx.lineTo(pts[k].x, pts[k].y);
        }
        pcbCtx.stroke();

        if (tr.hasResistor && pts.length >= 2) {
          const midX = (pts[0].x + pts[1].x) * 0.5;
          const midY = (pts[0].y + pts[1].y) * 0.5;
          pcbCtx.fillStyle = dark ? "#0D1117" : "#EDE9DF";
          pcbCtx.fillRect(midX - 7, midY - 3, 14, 6);
          pcbCtx.strokeStyle = tr.isAccent ? traceCopper : traceEmerald;
          pcbCtx.strokeRect(midX - 7, midY - 3, 14, 6);
        }

        const endPt = pts[pts.length - 1];
        pcbCtx.beginPath();
        pcbCtx.arc(endPt.x, endPt.y, 3.6, 0, Math.PI * 2);
        pcbCtx.fillStyle = dark ? "#090B0F" : "#EDE9DF";
        pcbCtx.fill();
        pcbCtx.strokeStyle = tr.isAccent
          ? dark
            ? "rgba(255, 90, 31, 0.65)"
            : "rgba(184, 50, 9, 0.68)"
          : dark
            ? "rgba(52, 211, 153, 0.6)"
            : "rgba(11, 94, 86, 0.62)";
        pcbCtx.lineWidth = 1.3;
        pcbCtx.stroke();

        pcbCtx.beginPath();
        pcbCtx.arc(endPt.x, endPt.y, 1.3, 0, Math.PI * 2);
        pcbCtx.fillStyle = tr.isAccent
          ? dark
            ? "#FF5A1F"
            : "#B83209"
          : dark
            ? "#10B981"
            : "#0B5E56";
        pcbCtx.fill();

        if (tr.label && w >= 900) {
          const isLeft = endPt.x < w * 0.5;
          pcbCtx.fillStyle = labelColor;
          pcbCtx.textAlign = isLeft ? "left" : "right";
          pcbCtx.fillText(
            tr.label,
            isLeft ? endPt.x + 8 : endPt.x - 8,
            endPt.y + 3
          );
        }

        const speedMult = 1 + pulseBoost * 1.8;
        const progress =
          (elapsed * tr.speed * speedMult + tr.offset + targetScroll * 0.8) %
          1.0;
        const head = samplePolyline(pts, progress);
        const tail = samplePolyline(pts, Math.max(0, progress - 0.1));

        const grad = pcbCtx.createLinearGradient(
          tail.x,
          tail.y,
          head.x,
          head.y
        );
        const pulseRgb = tr.isAccent
          ? dark
            ? "255, 90, 31"
            : "184, 50, 9"
          : dark
            ? "16, 185, 129"
            : "11, 94, 86";
        grad.addColorStop(0, `rgba(${pulseRgb}, 0)`);
        grad.addColorStop(1, `rgba(${pulseRgb}, ${dark ? 0.95 : 0.88})`);

        pcbCtx.beginPath();
        pcbCtx.strokeStyle = grad;
        pcbCtx.lineWidth = 2.4;
        pcbCtx.moveTo(tail.x, tail.y);
        pcbCtx.lineTo(head.x, head.y);
        pcbCtx.stroke();

        pcbCtx.beginPath();
        pcbCtx.arc(head.x, head.y, 2.2, 0, Math.PI * 2);
        pcbCtx.fillStyle = tr.isAccent
          ? dark
            ? "#FF5A1F"
            : "#B83209"
          : dark
            ? "#34D399"
            : "#0B5E56";
        pcbCtx.fill();
      }

      // Edge Probe Tether Lines: activate ONLY when pointer is in outer flanks (<22% or >78%)
      if (
        targetMouse.active &&
        w >= 768 &&
        (targetMouse.x < 0.22 || targetMouse.x > 0.78)
      ) {
        const px = uniforms.uMouse.value.x * w;
        const py = uniforms.uMouse.value.y * h;

        const nearest = viaPads
          .map((pad) => ({
            pad,
            dist: Math.hypot(pad.x - px, pad.y - py),
          }))
          .filter((item) => item.dist < 340)
          .sort((a, b) => a.dist - b.dist)
          .slice(0, 3);

        if (nearest.length > 0) {
          for (const item of nearest) {
            const strength = Math.max(0.12, 1 - item.dist / 340);
            const tetherRgb = item.pad.isAccent
              ? dark
                ? "255, 90, 31"
                : "184, 50, 9"
              : dark
                ? "52, 211, 153"
                : "11, 94, 86";

            pcbCtx.beginPath();
            pcbCtx.strokeStyle = `rgba(${tetherRgb}, ${strength * 0.55})`;
            pcbCtx.lineWidth = 1;
            pcbCtx.setLineDash([4, 4]);
            pcbCtx.moveTo(item.pad.x, item.pad.y);
            pcbCtx.lineTo(px, py);
            pcbCtx.stroke();
            pcbCtx.setLineDash([]);
          }

          pcbCtx.beginPath();
          pcbCtx.arc(px, py, 10, 0, Math.PI * 2);
          pcbCtx.strokeStyle = dark
            ? "rgba(255, 90, 31, 0.55)"
            : "rgba(184, 50, 9, 0.55)";
          pcbCtx.lineWidth = 1;
          pcbCtx.stroke();
        }
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dark = isDarkRef.current;
      const desiredDark = dark ? 1.0 : 0.0;
      if (uniforms.uIsDark.value !== desiredDark) {
        uniforms.uIsDark.value = desiredDark;
        uniforms.uAccent.value.set(dark ? "#FF5A1F" : "#B83209");
        uniforms.uSecondary.value.set(dark ? "#10B981" : "#0B5E56");
        planeMat.blending = dark
          ? THREE.AdditiveBlending
          : THREE.NormalBlending;
        planeMat.needsUpdate = true;
      }

      if (!reducedMotion) {
        uniforms.uTime.value += dt;
      }
      uniforms.uClickAge.value = Math.min(12.0, uniforms.uClickAge.value + dt);
      pulseBoost = Math.max(0, pulseBoost - dt * 1.4);

      uniforms.uMouse.value.x +=
        (targetMouse.x - uniforms.uMouse.value.x) * 0.08;
      uniforms.uMouse.value.y +=
        (targetMouse.y - uniforms.uMouse.value.y) * 0.08;
      uniforms.uScroll.value += (targetScroll - uniforms.uScroll.value) * 0.08;

      camera.position.x = (uniforms.uMouse.value.x - 0.5) * 1.1;
      camera.position.y = -5.2 + uniforms.uScroll.value * 1.35;
      camera.lookAt(0, 0.3 + uniforms.uScroll.value * 0.4, 0);

      renderer.render(scene, camera);
      drawPcbOverlay(uniforms.uTime.value);

      if (!staticOnly && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (!staticOnly) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", syncSize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onWindowClick);
      window.removeEventListener("shams:radio-pulse", onCustomPulse);

      planeGeo.dispose();
      planeMat.dispose();
      pointsGeo.dispose();
      pointsMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [mode]);

  if (mode === "minimal") {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      style={{
        maskImage:
          "linear-gradient(to bottom, transparent 0px, black 72px, black calc(100% - 64px), transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(to bottom, transparent 0px, black 72px, black calc(100% - 64px), transparent 100%)",
      }}
    >
      <div
        className="absolute -top-32 -start-32 h-[420px] w-[420px] rounded-full blur-3xl transition-opacity duration-500"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(255,90,31,0.16) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(184,50,9,0.14) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-32 -end-32 h-[460px] w-[460px] rounded-full blur-3xl transition-opacity duration-500"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(11,94,86,0.12) 0%, transparent 70%)",
        }}
      />

      <div ref={webglContainerRef} className="absolute inset-0" />
      <canvas ref={pcbCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
