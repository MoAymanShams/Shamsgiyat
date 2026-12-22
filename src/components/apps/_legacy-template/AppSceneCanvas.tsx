"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { AppIdentityConfig } from "@/data/apps";
import { getPerfPixelRatio } from "@/components/PerformanceProvider";
import { isSoftwareWebGL } from "@/lib/webgl";

const meshFragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec3 uBg;
  uniform vec3 uSurface;
  uniform vec3 uAccent;
  uniform float uMode; // 0 = sunset-horizon, 1 = gradient-mesh

  void main() {
    vec2 uv = vUv;
    vec2 p = uv - 0.5;
    vec2 m = (uMouse - 0.5) * 0.12;

    if (uMode < 0.5) {
      // Sunset-horizon mode
      float d = length(p - vec2(0.18, 0.05) + m);
      float sun = 1.0 - smoothstep(0.21, 0.22, d);
      float scan = smoothstep(-0.1, 0.2, sin((p.y + 0.05) * 85.0 + uTime * 0.4));
      float below = 1.0 - smoothstep(-0.04, -0.03, p.y);
      vec3 col = mix(uSurface, uBg, smoothstep(-0.4, 0.4, p.y));
      col = mix(col, uAccent, sun * mix(1.0, scan, below * 0.9) * 0.34);
      col = pow(max(col, vec3(0.0)), vec3(1.0 / 2.2));
      gl_FragColor = vec4(col, 1.0);
    } else {
      // Flowing gradient-mesh mode (distinct moving silk ribbons + crisp spotlight + grain)
      vec2 spotCenter = (uMouse - 0.5) * 0.72;
      float spot = exp(-dot(p - spotCenter, p - spotCenter) * 9.0);

      float baseWave = sin(p.x * 2.4 + uTime * 0.45 + m.x * 2.0) * cos(p.y * 2.1 - uTime * 0.35);
      float tealPath = (p.x * 0.65 + p.y * 0.85) - sin(uTime * 0.68 + p.x * 2.8) * 0.16;
      float tealRibbon = exp(-pow(tealPath, 2.0) * 18.0);

      float goldPath = (p.x * 0.75 - p.y * 0.7) + cos(uTime * 0.56 + p.y * 2.6) * 0.18;
      float goldRibbon = exp(-pow(goldPath, 2.0) * 22.0);

      vec3 tealInk = vec3(0.025, 0.145, 0.13);
      vec3 col = mix(uBg, uSurface, smoothstep(-0.55, 0.55, baseWave) * 0.75 + 0.15);
      col = mix(col, tealInk, tealRibbon * 0.48);
      col = mix(col, uAccent, (goldRibbon * 0.18) + (spot * 0.22));

      float grain = (fract(sin(dot(vUv * 420.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.018;
      col = pow(max(col + grain, vec3(0.0)), vec3(1.0 / 2.2));
      gl_FragColor = vec4(col, 1.0);
    }
  }
`;

const simpleVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 1.0);
  }
`;

export function AppSceneCanvas({
  identity,
}: {
  identity: AppIdentityConfig;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scene: sceneType, palette } = identity;
  const paletteRef = useRef(palette);

  useEffect(() => {
    paletteRef.current = palette;
  }, [palette]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;
    let isVisible = true;
    let renderer: THREE.WebGLRenderer | null = null;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || 520;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0, 5.5);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      const softwareRenderer = isSoftwareWebGL(renderer.getContext());
      const staticOnly = reducedMotion || softwareRenderer;
      renderer.setPixelRatio(getPerfPixelRatio(2));
      renderer.setSize(width, height);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const bgCol = new THREE.Color(paletteRef.current.bg);
      const surfaceCol = new THREE.Color(paletteRef.current.surface);
      const accentCol = new THREE.Color(paletteRef.current.accent);
      const inkCol = new THREE.Color(paletteRef.current.ink);

      const syncPalette = () => {
        const p = paletteRef.current;
        bgCol.set(p.bg);
        surfaceCol.set(p.surface);
        accentCol.set(p.accent);
        inkCol.set(p.ink);
      };

      const targetMouse = new THREE.Vector2(0.5, 0.5);
      const currentMouse = new THREE.Vector2(0.5, 0.5);

      const onPointerMove = (e: PointerEvent) => {
        targetMouse.x = e.clientX / window.innerWidth;
        targetMouse.y = 1.0 - e.clientY / window.innerHeight;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      const disposables: { dispose: () => void }[] = [];
      let updateFn: (t: number) => void = () => {};

      let wireframeGroup: THREE.Group | null = null;

      if (sceneType === "sunset-horizon" || sceneType === "gradient-mesh") {
        const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
        const uniforms = {
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uBg: { value: bgCol },
          uSurface: { value: surfaceCol },
          uAccent: { value: accentCol },
          uMode: { value: sceneType === "sunset-horizon" ? 0.0 : 1.0 },
        };
        const geo = new THREE.PlaneGeometry(2, 2);
        const mat = new THREE.ShaderMaterial({
          vertexShader: simpleVertexShader,
          fragmentShader: meshFragmentShader,
          uniforms,
          depthWrite: false,
        });
        const mesh = new THREE.Mesh(geo, mat);
        scene.add(mesh);
        disposables.push(geo, mat);

        updateFn = (t: number) => {
          uniforms.uTime.value = t;
          uniforms.uMouse.value.copy(currentMouse);
          renderer?.render(scene, orthoCam);
        };
      } else if (sceneType === "wireframe-prism") {
        const group = new THREE.Group();
        wireframeGroup = group;
        group.position.set(width > 900 ? 1.4 : 0, 0, 0);
        scene.add(group);

        const icoGeo = new THREE.IcosahedronGeometry(1.45, 1);
        const wireGeo = new THREE.WireframeGeometry(icoGeo);
        const wireMat = new THREE.LineBasicMaterial({
          color: accentCol,
          transparent: true,
          opacity: 0.55,
        });
        const wire = new THREE.LineSegments(wireGeo, wireMat);
        group.add(wire);

        const torusGeo = new THREE.TorusGeometry(2.0, 0.015, 12, 96);
        const torusMat = new THREE.MeshBasicMaterial({
          color: inkCol,
          transparent: true,
          opacity: 0.25,
        });
        const torus = new THREE.Mesh(torusGeo, torusMat);
        torus.rotation.x = 1.1;
        group.add(torus);

        disposables.push(icoGeo, wireGeo, wireMat, torusGeo, torusMat);

        updateFn = (t: number) => {
          group.rotation.y = t * 0.25 + (currentMouse.x - 0.5) * 0.8;
          group.rotation.x = t * 0.14 + (currentMouse.y - 0.5) * 0.5;
          torus.rotation.z = -t * 0.2;
          renderer?.render(scene, camera);
        };
      } else {
        // particle-field
        const count = 240;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 10;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
        }
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const mat = new THREE.PointsMaterial({
          color: accentCol,
          size: 0.055,
          transparent: true,
          opacity: 0.72,
        });
        const points = new THREE.Points(geo, mat);
        scene.add(points);
        disposables.push(geo, mat);

        updateFn = (t: number) => {
          points.rotation.y = t * 0.06 + (currentMouse.x - 0.5) * 0.35;
          points.rotation.x = (currentMouse.y - 0.5) * 0.25;
          renderer?.render(scene, camera);
        };
      }

      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      );
      observer.observe(container);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || 520;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
        if (wireframeGroup) {
          wireframeGroup.position.x = w > 900 ? 1.4 : 0;
        }
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);
      window.addEventListener("resize", handleResize);

      const startTime = performance.now();
      const animate = () => {
        if (!staticOnly && !document.hidden) {
          rafId = requestAnimationFrame(animate);
        }
        if ((!isVisible || document.hidden) && !staticOnly) return;
        syncPalette();
        currentMouse.lerp(targetMouse, 0.05);
        updateFn(staticOnly ? 0 : (performance.now() - startTime) / 1000);
      };
      const onVisibilityChange = () => {
        if (document.hidden) {
          cancelAnimationFrame(rafId);
        } else if (!staticOnly) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(animate);
        }
      };
      document.addEventListener("visibilitychange", onVisibilityChange);
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        document.removeEventListener("visibilitychange", onVisibilityChange);
        observer.disconnect();
        resizeObserver.disconnect();
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("resize", handleResize);
        disposables.forEach((d) => d.dispose());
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
  }, [sceneType]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}
