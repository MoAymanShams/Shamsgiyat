"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { useStudioTheme } from "@/components/ThemeProvider";
import { getPerfPixelRatio } from "@/components/PerformanceProvider";
import { isSoftwareWebGL } from "@/lib/webgl";

export function SolarArtifactCanvas({
  resetTrigger = 0,
}: {
  resetTrigger?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const themeMixRef = useRef({ value: 0 });
  const dragStateRef = useRef({
    isDragging: false,
    lastX: 0,
    lastY: 0,
    rotX: 0,
    rotY: 0,
    velX: 0,
    velY: 0,
  });
  const { theme } = useStudioTheme();

  useEffect(() => {
    gsap.to(themeMixRef.current, {
      value: theme === "dusk" ? 1 : 0,
      duration: 0.85,
      ease: "power2.inOut",
    });
  }, [theme]);

  useEffect(() => {
    if (resetTrigger === 0) return;
    gsap.to(dragStateRef.current, {
      rotX: 0,
      rotY: 0,
      velX: 0,
      velY: 0,
      duration: 0.9,
      ease: "power3.out",
    });
  }, [resetTrigger]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId = 0;
    let isVisible = true;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const width = container.clientWidth || 420;
      const height = container.clientHeight || 420;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
      camera.position.set(0, 0.15, 5.6);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(getPerfPixelRatio(2));
      renderer.setSize(width, height);
      renderer.domElement.style.display = "block";
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      container.appendChild(renderer.domElement);

      const group = new THREE.Group();
      scene.add(group);

      const sunGeo = new THREE.SphereGeometry(0.75, 36, 36);
      const sunMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#FAF0DC"),
        emissive: new THREE.Color("#F4C7A1"),
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      const sunSphere = new THREE.Mesh(sunGeo, sunMat);
      group.add(sunSphere);

      const ringConfigs = [
        { radius: 1.25, tube: 0.015, color: "#DC6B41", rx: 0.4, ry: 0.2 },
        { radius: 1.55, tube: 0.01, color: "#6E2E1D", rx: -0.6, ry: 0.5 },
        { radius: 1.85, tube: 0.012, color: "#BA4F2C", rx: 1.1, ry: -0.3 },
      ];

      const rings: {
        mesh: THREE.Mesh;
        geo: THREE.TorusGeometry;
        mat: THREE.MeshBasicMaterial;
      }[] = [];

      ringConfigs.forEach((cfg) => {
        const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 100);
        const mat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(cfg.color),
          transparent: true,
          opacity: 0.72,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.set(cfg.rx, cfg.ry, 0);
        group.add(mesh);
        rings.push({ mesh, geo, mat });
      });

      const satGeo = new THREE.OctahedronGeometry(0.14, 0);
      const satMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#DC6B41"),
        flatShading: true,
        roughness: 0.35,
      });
      const satellite = new THREE.Mesh(satGeo, satMat);
      group.add(satellite);

      const ambient = new THREE.AmbientLight("#FAF0DC", 1.4);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight("#FAF0DC", 2.0);
      keyLight.position.set(4, 5, 4);
      scene.add(keyLight);

      const warmLight = new THREE.PointLight("#DC6B41", 2.5, 10);
      warmLight.position.set(-2, -1, 2);
      scene.add(warmLight);

      let hoverX = 0;
      let hoverY = 0;

      const onPointerDown = (e: PointerEvent) => {
        dragStateRef.current.isDragging = true;
        dragStateRef.current.lastX = e.clientX;
        dragStateRef.current.lastY = e.clientY;
        container.setPointerCapture(e.pointerId);
      };

      const onPointerMove = (e: PointerEvent) => {
        const ds = dragStateRef.current;
        if (ds.isDragging) {
          const dx = e.clientX - ds.lastX;
          const dy = e.clientY - ds.lastY;
          ds.velY = dx * 0.0085;
          ds.velX = dy * 0.0085;
          ds.rotY += ds.velY;
          ds.rotX += ds.velX;
          ds.lastX = e.clientX;
          ds.lastY = e.clientY;
        } else {
          const rect = container.getBoundingClientRect();
          hoverX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.5;
          hoverY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
        }
      };

      const onPointerUp = (e: PointerEvent) => {
        dragStateRef.current.isDragging = false;
        if (container.hasPointerCapture(e.pointerId)) {
          container.releasePointerCapture(e.pointerId);
        }
      };

      container.addEventListener("pointerdown", onPointerDown);
      container.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      container.addEventListener("pointerup", onPointerUp);
      container.addEventListener("pointercancel", onPointerUp);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || 420;
        const h = container.clientHeight || 420;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };

      window.addEventListener("resize", handleResize);

      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const observer = new IntersectionObserver(
        ([entry]) => {
          isVisible = entry.isIntersecting;
        },
        { threshold: 0.01 }
      );
      observer.observe(container);

      const startTime = performance.now();
      const dayRing2Col = new THREE.Color("#6E2E1D");
      const duskRing2Col = new THREE.Color("#F4C7A1");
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
        const t = isStatic() ? 0 : (now - startTime) / 1000;
        const mixVal = themeMixRef.current.value;
        const ds = dragStateRef.current;

        if (!ds.isDragging) {
          ds.rotX += ds.velX;
          ds.rotY += ds.velY;
          ds.velX *= 0.94;
          ds.velY *= 0.94;
        }

        sunMat.emissiveIntensity = 0.35 + mixVal * 0.45;
        rings[1].mat.color.lerpColors(dayRing2Col, duskRing2Col, mixVal);

        rings[0].mesh.rotation.z = t * 0.35;
        rings[1].mesh.rotation.x = -0.6 + t * 0.24;
        rings[2].mesh.rotation.y = -0.3 - t * 0.18;

        satellite.position.x = Math.cos(t * 0.9) * 1.55;
        satellite.position.y = Math.sin(t * 0.9) * 0.75;
        satellite.position.z = Math.sin(t * 0.9) * 1.25;
        satellite.rotation.y = t * 1.4;

        group.rotation.y +=
          (ds.rotY + hoverX - group.rotation.y) * 0.12;
        group.rotation.x +=
          (ds.rotX + hoverY - group.rotation.x) * 0.12;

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
        resizeObserver.disconnect();
        container.removeEventListener("pointerdown", onPointerDown);
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerup", onPointerUp);
        container.removeEventListener("pointercancel", onPointerUp);
        window.removeEventListener("resize", handleResize);
        sunGeo.dispose();
        sunMat.dispose();
        satGeo.dispose();
        satMat.dispose();
        rings.forEach(({ geo, mat }) => {
          geo.dispose();
          mat.dispose();
        });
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
      data-cursor="orbit"
      className="relative w-full aspect-square max-h-[460px] touch-none cursor-grab active:cursor-grabbing"
    />
  );
}
