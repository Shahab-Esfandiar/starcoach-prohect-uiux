"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

export function HeroWebGLScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.className = "w-full h-full block touch-none";
    renderer.domElement.setAttribute("aria-label", "صحنه سه‌بعدی ظروف سفالی دست‌ساز خونه‌بازار");
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const width = container.clientWidth || 420;
    const height = container.clientHeight || 400;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 1.55, 6.4);
    camera.lookAt(0, 0.65, 0);

    // Warm studio lighting
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0xcab8a3, 1.4);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d8, 2.25);
    keyLight.position.set(4.5, 6.5, 5.5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd2e6dc, 1.05);
    rimLight.position.set(-5.0, 3.2, -3.5);
    scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight(0xf6dfd2, 0.65);
    fillLight.position.set(-3.0, 1.5, 4.0);
    scene.add(fillLight);

    const root = new THREE.Group();
    root.position.y = -0.15;
    scene.add(root);

    const disposables: { dispose: () => void }[] = [];
    const track = <T extends { dispose: () => void }>(obj: T): T => {
      disposables.push(obj);
      return obj;
    };

    // Soft grounded radial shadow texture
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext("2d");
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 120);
      grad.addColorStop(0, "rgba(31, 28, 24, 0.24)");
      grad.addColorStop(0.55, "rgba(31, 28, 24, 0.09)");
      grad.addColorStop(1, "rgba(31, 28, 24, 0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = track(new THREE.CanvasTexture(shadowCanvas));
    const shadowGeo = track(new THREE.PlaneGeometry(4.4, 4.4));
    const shadowMat = track(
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = -0.22;
    root.add(shadowMesh);

    // Travertine plinth disc
    const plinthGeo = track(new THREE.CylinderGeometry(1.78, 1.88, 0.22, 56));
    const plinthMat = track(
      new THREE.MeshStandardMaterial({ color: 0xeee5d9, roughness: 0.78, metalness: 0.02 })
    );
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -0.1;
    root.add(plinth);

    const plinthRingGeo = track(new THREE.TorusGeometry(1.81, 0.018, 12, 72));
    const brassMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc97a16, roughness: 0.34, metalness: 0.62 })
    );
    const plinthRing = new THREE.Mesh(plinthRingGeo, brassMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.01;
    root.add(plinthRing);

    // 1. Centerpiece Persian Terracotta Amphora Vase
    const vaseProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.54, 0.14),
      new THREE.Vector2(0.76, 0.62),
      new THREE.Vector2(0.84, 1.12),
      new THREE.Vector2(0.72, 1.56),
      new THREE.Vector2(0.42, 1.92),
      new THREE.Vector2(0.32, 2.22),
      new THREE.Vector2(0.39, 2.46),
      new THREE.Vector2(0.33, 2.48),
      new THREE.Vector2(0.25, 2.2),
    ];
    const vaseGeo = track(new THREE.LatheGeometry(vaseProfile, 56));
    const terracottaMat = track(
      new THREE.MeshStandardMaterial({ color: 0xb84a27, roughness: 0.58, metalness: 0.04 })
    );
    const vase = new THREE.Mesh(vaseGeo, terracottaMat);
    vase.position.set(0.0, 0.01, -0.18);
    root.add(vase);

    // Glazed sage collar band on vase
    const collarGeo = track(new THREE.TorusGeometry(0.44, 0.055, 20, 48));
    const sageGlazeMat = track(
      new THREE.MeshStandardMaterial({ color: 0x3f6254, roughness: 0.28, metalness: 0.08 })
    );
    const collar = new THREE.Mesh(collarGeo, sageGlazeMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0.0, 1.88, -0.18);
    root.add(collar);

    // Delicate terracotta handles
    const handleCurveR = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.34, 2.22, -0.18),
      new THREE.Vector3(0.82, 2.04, -0.18),
      new THREE.Vector3(0.92, 1.56, -0.18),
      new THREE.Vector3(0.68, 1.32, -0.18),
    ]);
    const handleGeoR = track(new THREE.TubeGeometry(handleCurveR, 28, 0.05, 12, false));
    root.add(new THREE.Mesh(handleGeoR, terracottaMat));

    const handleCurveL = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 2.22, -0.18),
      new THREE.Vector3(-0.82, 2.04, -0.18),
      new THREE.Vector3(-0.92, 1.56, -0.18),
      new THREE.Vector3(-0.68, 1.32, -0.18),
    ]);
    const handleGeoL = track(new THREE.TubeGeometry(handleCurveL, 28, 0.05, 12, false));
    root.add(new THREE.Mesh(handleGeoL, terracottaMat));

    // 2. Hand-thrown Ceramic Bowl (front-left)
    const bowlProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.34, 0.0),
      new THREE.Vector2(0.58, 0.24),
      new THREE.Vector2(0.68, 0.54),
      new THREE.Vector2(0.61, 0.56),
      new THREE.Vector2(0.51, 0.26),
      new THREE.Vector2(0.28, 0.09),
      new THREE.Vector2(0.0, 0.08),
    ];
    const bowlGeo = track(new THREE.LatheGeometry(bowlProfile, 48));
    const creamCeramicMat = track(
      new THREE.MeshStandardMaterial({ color: 0xf7f2ea, roughness: 0.36, metalness: 0.04 })
    );
    const bowl = new THREE.Mesh(bowlGeo, creamCeramicMat);
    bowl.position.set(-0.92, 0.01, 0.62);
    root.add(bowl);

    // Glazed sage accent inside bowl
    const innerGeo = track(new THREE.CylinderGeometry(0.46, 0.28, 0.04, 36));
    const innerDisc = new THREE.Mesh(innerGeo, sageGlazeMat);
    innerDisc.position.set(-0.92, 0.2, 0.62);
    root.add(innerDisc);

    // 3. Artisanal Preserve Jar with Brass Lid (right)
    const jarProfile = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.38, 0.0),
      new THREE.Vector2(0.46, 0.14),
      new THREE.Vector2(0.48, 0.58),
      new THREE.Vector2(0.42, 0.84),
      new THREE.Vector2(0.32, 0.94),
    ];
    const jarGeo = track(new THREE.LatheGeometry(jarProfile, 42));
    const ochreMat = track(
      new THREE.MeshStandardMaterial({ color: 0xc5753c, roughness: 0.44, metalness: 0.05 })
    );
    const jar = new THREE.Mesh(jarGeo, ochreMat);
    jar.position.set(0.95, 0.01, 0.48);
    root.add(jar);

    const lidGeo = track(new THREE.CylinderGeometry(0.35, 0.36, 0.14, 36));
    const lid = new THREE.Mesh(lidGeo, brassMat);
    lid.position.set(0.95, 1.0, 0.48);
    root.add(lid);

    // 4. Floating tilted brass geometric halo & Shamseh star accent
    const orbitGroup = new THREE.Group();
    orbitGroup.position.set(0, 1.18, 0);
    const haloGeo = track(new THREE.TorusGeometry(2.15, 0.016, 12, 96));
    const halo = new THREE.Mesh(haloGeo, brassMat);
    halo.rotation.x = Math.PI / 2.25;
    halo.rotation.y = 0.24;
    orbitGroup.add(halo);

    const starGeo = track(new THREE.OctahedronGeometry(0.11, 0));
    const starA = new THREE.Mesh(starGeo, terracottaMat);
    starA.position.set(2.12, 0.26, 0.18);
    orbitGroup.add(starA);

    const starB = new THREE.Mesh(starGeo, sageGlazeMat);
    starB.position.set(-2.06, -0.22, -0.35);
    starB.scale.setScalar(0.82);
    orbitGroup.add(starB);
    root.add(orbitGroup);

    // Interaction state (smooth hover tilt + drag rotate)
    let isDragging = false;
    let lastX = 0;
    let targetRotY = -0.35;
    let currentRotY = -0.35;
    let targetRotX = 0.08;
    let currentRotX = 0.08;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - lastX;
        lastX = e.clientX;
        targetRotY += dx * 0.012;
        return;
      }
      if (e.pointerType !== "mouse") return;
      const rect = container.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetRotX = Math.max(-0.18, Math.min(0.28, 0.08 + ny * 0.24));
      targetRotY += nx * 0.006;
    };

    const onPointerUp = (e: PointerEvent) => {
      isDragging = false;
      renderer.domElement.releasePointerCapture?.(e.pointerId);
    };

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);

    const resize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    resize();

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    let rafId = 0;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();

    const renderFrame = () => {
      const elapsed = clock.getElapsedTime();
      if (!reducedMotion && !isDragging) {
        targetRotY += 0.0032;
      }
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentRotX += (targetRotX - currentRotX) * 0.08;
      root.rotation.y = currentRotY;
      root.rotation.x = currentRotX;
      if (!reducedMotion) {
        orbitGroup.rotation.z = Math.sin(elapsed * 0.6) * 0.08;
        starA.rotation.y = elapsed * 0.8;
        starB.rotation.y = -elapsed * 0.65;
      }
      renderer.render(scene, camera);
    };

    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const animate = () => {
      if (!isVisible || !isTabVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      renderFrame();
    };

    const startLoop = () => {
      if (rafId || !isVisible || !isTabVisible) return;
      renderFrame();
      rafId = requestAnimationFrame(animate);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible && isTabVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(container);

    const onVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isVisible && isTabVisible) startLoop();
      else stopLoop();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    renderFrame();
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  if (webglFailed) {
    return (
      <div className="w-full h-[320px] sm:h-[390px] lg:h-[440px] flex items-center justify-center">
        <div className="w-72 aspect-[4/3] rounded-2xl overflow-hidden border border-border bg-surface shadow-xl">
          <img
            src="/images/listings/listing-33.jpg"
            alt="ظروف سفالی دست‌ساز خونه‌بازار"
            className="w-full h-full object-cover"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div
        ref={containerRef}
        className="w-full h-[320px] sm:h-[390px] lg:h-[440px] cursor-grab active:cursor-grabbing"
      />
      <p className="text-center text-[11px] text-ink-muted -mt-2 select-none">
        برای چرخش مدل سه‌بعدی بکشید
      </p>
    </div>
  );
}
