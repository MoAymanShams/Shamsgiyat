"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { getPerfPixelRatio } from "@/components/PerformanceProvider";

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

    // Normalized world coords (-1..1 roughly)
    vec2 normP = vec2(pos.x / 12.0, pos.y / 7.5);

    // Multi-band RF carrier interference + Chladni standing harmonics
    float carrierFreq = 2.1 + uScroll * 1.35;
    float w1 = sin(pos.x * 0.72 * carrierFreq + uTime * 1.35) * cos(pos.y * 0.64 - uTime * 0.92);
    float w2 = sin((pos.x * 0.48 - pos.y * 0.55) * 1.6 - uTime * 1.05) * 0.55;
    float radial = length(pos.xy);
    float chladni = cos(radial * (1.15 + uScroll * 0.5) - uTime * 1.6) * 0.36;

    // Amplify wave drama toward outer screen flanks ("every side & corner")
    float edgeBoost = smoothstep(0.12, 0.95, abs(normP.x)) * 0.75 + 0.55;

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

    float elevation = (w1 + w2 + chladni) * 0.52 * edgeBoost + mouseField + shockWave;
    pos.z += elevation;

    vElevation = elevation;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const waveFragmentShader = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uIsDark;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;

  varying vec2 vUv;
  varying float vElevation;
  varying float vMouseGlow;
  varying float vShock;

  void main() {
    // Crisp RF grid + topographic isolines
    vec2 gridUv = vUv * vec2(44.0, 28.0);
    vec2 gridDist = abs(fract(gridUv - 0.5) - 0.5);
    float gridLine = 1.0 - smoothstep(0.0, 0.045, min(gridDist.x, gridDist.y));

    // Topographic elevation contour rings
    float contourPhase = fract(vElevation * 2.8 - uTime * 0.15);
    float contourLine = 1.0 - smoothstep(0.0, 0.09, abs(contourPhase - 0.5));

    // High-frequency carrier micro-ripples
    float microWave = 1.0 - smoothstep(0.0, 0.07, abs(fract(vUv.y * 64.0 + sin(vUv.x * 18.0 + uTime) * 0.5) - 0.5));

    float crest = smoothstep(-0.35, 0.85, vElevation);
    vec3 baseWire = mix(uSecondary, uAccent, crest * 0.78 + vMouseGlow * 0.35 + vShock * 0.6);

    float lineStrength = gridLine * 0.34 + contourLine * 0.62 + microWave * 0.14;

    // Keep center breathing slightly softer while flanks & corners blaze with signals
    vec2 centered = vUv - 0.5;
    float edgeVignette = smoothstep(0.04, 0.56, length(centered * vec2(1.25, 0.95)));
    float visibility = mix(0.32, 0.95, edgeVignette) + vMouseGlow * 0.42 + vShock * 0.65;

    float baseAlpha = uIsDark > 0.5 ? 0.52 : 0.34;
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
    float alpha = soft * vGlow * (uIsDark > 0.5 ? 0.75 : 0.5);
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

  // Left-flank Manhattan 45-degree PCB signal buses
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

  // Right-flank mirrored Manhattan 45-degree PCB signal buses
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

  // Corner diagonal telemetry buses (Top-Left, Top-Right, Bottom-Left, Bottom-Right)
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
  const webglContainerRef = useRef<HTMLDivElement>(null);
  const pcbCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDarkRef = useRef(isDark);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    const container = webglContainerRef.current;
    const pcbCanvas = pcbCanvasRef.current;
    if (!container || !pcbCanvas) return;

    const pcbCtx = pcbCanvas.getContext("2d");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // 1. Setup Three.js GPU Wavefield Scene
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    const dpr = getPerfPixelRatio(1.75);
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
    const segX = isMobile ? 64 : 128;
    const segY = isMobile ? 44 : 84;

    const planeGeo = new THREE.PlaneGeometry(26, 16, segX, segY);
    const uniforms = {
      uTime: { value: 0 },
      uScroll: { value: 0 },
      uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      uClickOrigin: { value: new THREE.Vector2(0.5, 0.5) },
      uClickAge: { value: 10.0 },
      uIsDark: { value: isDarkRef.current ? 1.0 : 0.0 },
      uAccent: {
        value: new THREE.Color(isDarkRef.current ? "#FF5A1F" : "#D94412"),
      },
      uSecondary: {
        value: new THREE.Color(isDarkRef.current ? "#10B981" : "#0F766E"),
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

    // Floating 3D harmonic charge particles
    const particleCount = isMobile ? 140 : 320;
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

    // 2. Setup 2D High-DPI Electronic PCB Overlay
    let traces: PcbTrace[] = [];
    const syncSize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const nextDpr = getPerfPixelRatio(1.75);

      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h);
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      pointsUniforms.uPixelRatio.value = nextDpr;

      pcbCanvas.width = Math.max(1, Math.floor(w * nextDpr));
      pcbCanvas.height = Math.max(1, Math.floor(h * nextDpr));
      pcbCtx?.setTransform(nextDpr, 0, 0, nextDpr, 0, 0);

      traces = buildEdgeTraces(w, h);
    };

    syncSize();

    const targetMouse = { x: 0.5, y: 0.5 };
    let targetScroll = 0;
    let pulseBoost = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetMouse.x = e.clientX / Math.max(1, window.innerWidth);
      targetMouse.y = e.clientY / Math.max(1, window.innerHeight);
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
        ? "rgba(255, 90, 31, 0.22)"
        : "rgba(217, 68, 18, 0.18)";
      const traceEmerald = dark
        ? "rgba(16, 185, 129, 0.2)"
        : "rgba(15, 118, 110, 0.16)";
      const labelColor = dark
        ? "rgba(155, 166, 184, 0.42)"
        : "rgba(82, 88, 100, 0.42)";

      pcbCtx.lineCap = "round";
      pcbCtx.lineJoin = "round";
      pcbCtx.font = "9px monospace";

      for (let i = 0; i < traces.length; i++) {
        const tr = traces[i];
        const pts = tr.points;
        if (pts.length < 2) continue;

        // Draw PCB copper/emerald trace line
        pcbCtx.beginPath();
        pcbCtx.strokeStyle = tr.isAccent ? traceCopper : traceEmerald;
        pcbCtx.lineWidth = 1.25;
        pcbCtx.moveTo(pts[0].x, pts[0].y);
        for (let k = 1; k < pts.length; k++) {
          pcbCtx.lineTo(pts[k].x, pts[k].y);
        }
        pcbCtx.stroke();

        // Draw SMD resistor block on mid-segment if flagged
        if (tr.hasResistor && pts.length >= 2) {
          const midX = (pts[0].x + pts[1].x) * 0.5;
          const midY = (pts[0].y + pts[1].y) * 0.5;
          pcbCtx.fillStyle = dark ? "#0D1117" : "#EDE9DF";
          pcbCtx.fillRect(midX - 7, midY - 3, 14, 6);
          pcbCtx.strokeStyle = tr.isAccent ? traceCopper : traceEmerald;
          pcbCtx.strokeRect(midX - 7, midY - 3, 14, 6);
        }

        // Draw terminal Solder Via Pad at end of trace
        const endPt = pts[pts.length - 1];
        pcbCtx.beginPath();
        pcbCtx.arc(endPt.x, endPt.y, 3.6, 0, Math.PI * 2);
        pcbCtx.fillStyle = dark ? "#090B0F" : "#EDE9DF";
        pcbCtx.fill();
        pcbCtx.strokeStyle = tr.isAccent
          ? dark
            ? "rgba(255, 90, 31, 0.65)"
            : "rgba(217, 68, 18, 0.55)"
          : dark
            ? "rgba(52, 211, 153, 0.6)"
            : "rgba(15, 118, 110, 0.5)";
        pcbCtx.lineWidth = 1.3;
        pcbCtx.stroke();

        pcbCtx.beginPath();
        pcbCtx.arc(endPt.x, endPt.y, 1.3, 0, Math.PI * 2);
        pcbCtx.fillStyle = tr.isAccent ? "#FF5A1F" : "#10B981";
        pcbCtx.fill();

        // Schematic micro-label near terminal via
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

        // Traveling electron signal packet along trace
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
        const pulseRgb = tr.isAccent ? "255, 90, 31" : "16, 185, 129";
        grad.addColorStop(0, `rgba(${pulseRgb}, 0)`);
        grad.addColorStop(1, `rgba(${pulseRgb}, ${dark ? 0.95 : 0.8})`);

        pcbCtx.beginPath();
        pcbCtx.strokeStyle = grad;
        pcbCtx.lineWidth = 2.4;
        pcbCtx.moveTo(tail.x, tail.y);
        pcbCtx.lineTo(head.x, head.y);
        pcbCtx.stroke();

        pcbCtx.beginPath();
        pcbCtx.arc(head.x, head.y, 2.2, 0, Math.PI * 2);
        pcbCtx.fillStyle = tr.isAccent ? "#FF5A1F" : "#34D399";
        pcbCtx.fill();
      }
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Sync theme uniforms dynamically when user toggles Dusk/Daylight
      const dark = isDarkRef.current;
      const desiredDark = dark ? 1.0 : 0.0;
      if (uniforms.uIsDark.value !== desiredDark) {
        uniforms.uIsDark.value = desiredDark;
        uniforms.uAccent.value.set(dark ? "#FF5A1F" : "#D94412");
        uniforms.uSecondary.value.set(dark ? "#10B981" : "#0F766E");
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

      // Subtle camera parallax tilt with scroll & mouse
      camera.position.x = (uniforms.uMouse.value.x - 0.5) * 1.1;
      camera.position.y = -5.2 + uniforms.uScroll.value * 1.35;
      camera.lookAt(0, 0.3 + uniforms.uScroll.value * 0.4, 0);

      renderer.render(scene, camera);
      drawPcbOverlay(uniforms.uTime.value);

      if (!reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafId);
      } else if (!reducedMotion) {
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
  }, []);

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
      {/* Ambient electromagnetic corner glows */}
      <div
        className="absolute -top-32 -start-32 h-[420px] w-[420px] rounded-full blur-3xl transition-opacity duration-500"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(255,90,31,0.16) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(217,68,18,0.12) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute -bottom-32 -end-32 h-[460px] w-[460px] rounded-full blur-3xl transition-opacity duration-500"
        style={{
          background: isDark
            ? "radial-gradient(circle, rgba(16,185,129,0.14) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(15,118,110,0.1) 0%, transparent 70%)",
        }}
      />

      {/* Layer 1: Three.js GPU GLSL Wavefield + Harmonic Particles */}
      <div ref={webglContainerRef} className="absolute inset-0" />

      {/* Layer 2: High-DPI 2D Electronic PCB Traces, Resistors, Vias & Signal Pulses */}
      <canvas ref={pcbCanvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  );
}
