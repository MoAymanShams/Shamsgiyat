"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useStudioTheme } from "@/components/ThemeProvider";
import { useLanguage } from "@/components/LanguageProvider";
import { getPerfPixelRatio } from "@/components/PerformanceProvider";
import { isSoftwareWebGL } from "@/lib/webgl";

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uResolution;
  uniform vec2 uMouse;
  uniform float uScroll;
  uniform float uThemeMix;
  uniform float uDirSign;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float bayer4x4(vec2 pos) {
    int x = int(mod(pos.x, 4.0));
    int y = int(mod(pos.y, 4.0));
    int idx = x + y * 4;
    float m = 0.0;
    if (idx == 0) m = 0.0;
    else if (idx == 1) m = 8.0;
    else if (idx == 2) m = 2.0;
    else if (idx == 3) m = 10.0;
    else if (idx == 4) m = 12.0;
    else if (idx == 5) m = 4.0;
    else if (idx == 6) m = 14.0;
    else if (idx == 7) m = 6.0;
    else if (idx == 8) m = 3.0;
    else if (idx == 9) m = 11.0;
    else if (idx == 10) m = 1.0;
    else if (idx == 11) m = 9.0;
    else if (idx == 12) m = 15.0;
    else if (idx == 13) m = 7.0;
    else if (idx == 14) m = 13.0;
    else m = 5.0;
    return (m / 16.0) - 0.5;
  }

  void main() {
    vec2 uv = vUv;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    vec2 mouseOffset = (uMouse - 0.5) * vec2(0.05, 0.035);
    float scrollDrop = uScroll * 0.24;

    // Editorial Sunset Palette
    vec3 dayCream      = vec3(0.980, 0.941, 0.863); // #FAF0DC
    vec3 daySand       = vec3(0.957, 0.894, 0.784); // #F4E4C8
    vec3 dayPeach      = vec3(0.957, 0.780, 0.631); // #F4C7A1
    vec3 dayTerracotta = vec3(0.863, 0.420, 0.255); // #DC6B41
    vec3 daySienna     = vec3(0.729, 0.310, 0.173); // #BA4F2C
    vec3 dayEspresso   = vec3(0.431, 0.180, 0.114); // #6E2E1D

    vec3 duskSkyTop    = vec3(0.114, 0.047, 0.027); // #1D0C07
    vec3 duskSkyMid    = vec3(0.180, 0.075, 0.043); // #2E130B
    vec3 duskHorizon   = vec3(0.280, 0.110, 0.068);

    // 1. Calm Sky Gradient
    vec3 skyTop = mix(dayCream, duskSkyTop, uThemeMix);
    vec3 skyBot = mix(daySand, duskHorizon, uThemeMix);
    vec3 bg = mix(skyBot, skyTop, smoothstep(-0.25, 0.5, p.y));

    // 2. Editorial Sun Disc (High contrast in both Daylight & Dusk!)
    vec2 sunCenter = vec2(aspect > 1.1 ? 0.27 * uDirSign : 0.0, 0.06 - scrollDrop) + mouseOffset * 0.8;
    float dSun = length(p - sunCenter);

    // Subtle single outer arc (Tile #1)
    float arc = smoothstep(0.002, 0.0005, abs(dSun - 0.31));
    vec3 arcCol = mix(dayEspresso, dayPeach, uThemeMix);
    bg = mix(bg, arcCol, arc * 0.2);

    // Crisp Sun Disc
    float sunRadius = 0.22;
    float sunMask = 1.0 - smoothstep(sunRadius - 0.002, sunRadius + 0.002, dSun);

    // Daylight: rich Terracotta -> Warm Peach sun against Cream sky
    // Dusk: luminous Cream -> Terracotta sun against Espresso sky
    vec3 daySunCol  = mix(dayPeach, dayTerracotta, smoothstep(-0.18, 0.18, p.y - sunCenter.y));
    vec3 duskSunCol = mix(dayTerracotta, dayCream, smoothstep(-0.16, 0.20, p.y - sunCenter.y));
    vec3 sunCol = mix(daySunCol, duskSunCol, uThemeMix);

    // Clean progressive scanlines on the lower third of the sun (Tile #2 & #6)
    float horizonY = -0.02 - scrollDrop * 0.6;
    float belowHorizon = 1.0 - smoothstep(horizonY - 0.0015, horizonY + 0.0015, p.y);
    float stripeWave = sin((p.y - horizonY) * 115.0);
    float stripeCut = smoothstep(-0.08, 0.14, stripeWave);
    float finalSun = sunMask * mix(1.0, stripeCut, belowHorizon);

    bg = mix(bg, sunCol, finalSun);

    // 3. Silky-Smooth Layered Architectural Sand Dunes (Zero clipping, Tile #3 aesthetic)
    // Back Dune (Soft Peach in Day / Deep Sienna in Dusk)
    float dBackY = -0.15 + sin(p.x * 2.1 + 0.4 + mouseOffset.x * 1.6 + uTime * 0.08) * 0.065
                         + cos(p.x * 1.1 - 0.5) * 0.03;
    float backMask = 1.0 - smoothstep(dBackY - 0.0025, dBackY + 0.0025, p.y);
    vec3 backCol = mix(dayPeach, mix(dayEspresso, duskSkyMid, 0.35), uThemeMix);
    bg = mix(bg, backCol, backMask);

    // Mid Dune (Warm Terracotta in Day / Espresso in Dusk)
    float dMidY = -0.24 + cos(p.x * 1.85 - 0.9 - mouseOffset.x * 2.4 + uTime * 0.06) * 0.058
                        + sin(p.x * 0.9 + 1.2) * 0.025;
    float midMask = 1.0 - smoothstep(dMidY - 0.0025, dMidY + 0.0025, p.y);
    vec3 midCol = mix(dayTerracotta, dayEspresso, uThemeMix);
    bg = mix(bg, midCol, midMask);

    // Crisp editorial ridge line on Mid Dune (like Tile #3)
    float midLine = smoothstep(0.0022, 0.0005, abs(p.y - dMidY));
    bg = mix(bg, mix(dayEspresso, dayPeach, uThemeMix), midLine * 0.38);

    // Front Dune (Deep Sienna in Day / Deepest Umber in Dusk)
    float dFrontY = -0.35 + sin(p.x * 1.55 + 2.1 + mouseOffset.x * 3.2 - uTime * 0.05) * 0.048;
    float frontMask = 1.0 - smoothstep(dFrontY - 0.0025, dFrontY + 0.0025, p.y);
    vec3 frontCol = mix(daySienna, duskSkyTop, uThemeMix);
    bg = mix(bg, frontCol, frontMask);

    // Analog film grain + 4x4 print dithering
    float grain = (hash(uv * uResolution + fract(uTime) * 100.0) - 0.5) * 0.015;
    float dither = bayer4x4(gl_FragCoord.xy) * 0.005;
    bg += grain + dither;

    gl_FragColor = vec4(bg, 1.0);
  }
`;

export function SunsetHeroCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeMixRef = useRef({ value: 0 });
  const dirSignRef = useRef({ value: 1 });
  const { theme } = useStudioTheme();
  const { dir } = useLanguage();

  useEffect(() => {
    gsap.to(themeMixRef.current, {
      value: theme === "dusk" ? 1 : 0,
      duration: 0.9,
      ease: "power2.inOut",
    });
  }, [theme]);

  useEffect(() => {
    gsap.to(dirSignRef.current, {
      value: dir === "rtl" ? -1 : 1,
      duration: 0.85,
      ease: "power3.inOut",
    });
  }, [dir]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId = 0;
    let isVisible = true;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(getPerfPixelRatio(2));
      renderer.setSize(width, height);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const uniforms = {
        uTime: { value: 0 },
        uResolution: { value: new THREE.Vector2(width, height) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uScroll: { value: 0 },
        uThemeMix: { value: themeMixRef.current.value },
        uDirSign: { value: dirSignRef.current.value },
      };

      const geometry = new THREE.PlaneGeometry(2, 2);
      const material = new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms,
        depthWrite: false,
        depthTest: false,
      });
      scene.add(new THREE.Mesh(geometry, material));

      const targetMouse = new THREE.Vector2(0.5, 0.5);
      const currentMouse = new THREE.Vector2(0.5, 0.5);

      const handlePointerMove = (e: PointerEvent) => {
        targetMouse.x = e.clientX / window.innerWidth;
        targetMouse.y = 1.0 - e.clientY / window.innerHeight;
      };

      const handleScroll = () => {
        const scrollMax = Math.max(window.innerHeight, 1);
        uniforms.uScroll.value = Math.min(window.scrollY / scrollMax, 1.5);
      };

      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("scroll", handleScroll, { passive: true });

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        renderer.setSize(w, h);
        uniforms.uResolution.value.set(w, h);
      };
      window.addEventListener("resize", handleResize);

      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      );
      observer.observe(container);

      const startTime = performance.now();
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const softwareWebGL = isSoftwareWebGL(renderer.getContext());
      const isStatic = () =>
        reducedMotion ||
        softwareWebGL ||
        document.documentElement.getAttribute("data-perf") === "minimal";
      const isLowPower = () =>
        document.documentElement.getAttribute("data-perf") === "balanced" ||
        window.matchMedia("(pointer: coarse)").matches;
      const frameIntervalMs = isLowPower() ? 1000 / 24 : 0;
      let lastFrameTime = 0;

      const renderFrame = (now: number) => {
        currentMouse.lerp(targetMouse, 0.05);
        uniforms.uTime.value = isStatic() ? 0 : (now - startTime) / 1000;
        uniforms.uMouse.value.copy(currentMouse);
        uniforms.uThemeMix.value = themeMixRef.current.value;
        uniforms.uDirSign.value = dirSignRef.current.value;
        renderer?.render(scene, camera);
      };

      const startLoop = () => {
        if (animationFrameId || isStatic() || !isVisible || document.hidden) {
          return;
        }
        animationFrameId = requestAnimationFrame(animate);
      };

      const stopLoop = () => {
        if (animationFrameId) {
          cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
      };

      const animate = (now: number) => {
        animationFrameId = 0;
        if (!isVisible || document.hidden || isStatic()) {
          return;
        }
        if (frameIntervalMs === 0 || now - lastFrameTime >= frameIntervalMs) {
          lastFrameTime = now;
          renderFrame(now);
        }
        animationFrameId = requestAnimationFrame(animate);
      };

      observer.disconnect();
      const smartObserver = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
          if (isVisible && !document.hidden) {
            renderFrame(performance.now());
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0.01 }
      );
      smartObserver.observe(container);

      const handleVisibilityChange = () => {
        if (document.hidden) {
          stopLoop();
        } else if (isVisible) {
          renderFrame(performance.now());
          startLoop();
        }
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);

      renderFrame(performance.now());
      startLoop();

      return () => {
        stopLoop();
        smartObserver.disconnect();
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("scroll", handleScroll);
        window.removeEventListener("resize", handleResize);
        geometry.dispose();
        material.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      // Fallback
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}
