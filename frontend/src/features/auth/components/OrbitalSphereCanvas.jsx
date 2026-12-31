import { useEffect, useRef } from 'react';

// Deterministic PRNG so the orbital field always feels balanced and intentional
const createSeededRandom = (seed) => {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0xffffffff;
  };
};

// 3D rotation helpers (Euler order: X -> Y -> Z)
const rotate3D = (x, y, z, rx, ry, rz) => {
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y1 = y * cosX - z * sinX;
  const z1 = y * sinX + z * cosX;

  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x2 = x * cosY + z1 * sinY;
  const z2 = -x * sinY + z1 * cosY;

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  const x3 = x2 * cosZ - y1 * sinZ;
  const y3 = x2 * sinZ + y1 * cosZ;

  return { x: x3, y: y3, z: z2 };
};

// Precision aerospace gyroscope ring definitions (8 independent 3D tilted orbits)
const RING_CONFIGS = [
  {
    radiusRatio: 1.98,
    tiltX: 1.18,
    tiltY: -0.56,
    tiltZ: -0.44,
    spinX: 0.018,
    spinY: 0.042,
    spinZ: 0.012,
    lineWidth: 1.15,
    frontAlpha: 0.72,
    backAlpha: 0.14,
    color: [45, 212, 191],
    dashStep: 0,
    isHero: true,
    streak: { speed: 0.34, length: 0.92, phase: 0.6 },
  },
  {
    radiusRatio: 1.72,
    tiltX: 1.32,
    tiltY: 0.42,
    tiltZ: 0.24,
    spinX: -0.022,
    spinY: -0.031,
    spinZ: 0.015,
    lineWidth: 0.85,
    frontAlpha: 0.56,
    backAlpha: 0.11,
    color: [103, 232, 249],
    dashStep: 0,
    isHero: true,
    streak: { speed: -0.28, length: 0.78, phase: 2.9 },
  },
  {
    radiusRatio: 1.54,
    tiltX: 1.48,
    tiltY: -0.22,
    tiltZ: -0.18,
    spinX: 0.012,
    spinY: -0.026,
    spinZ: -0.02,
    lineWidth: 0.72,
    frontAlpha: 0.46,
    backAlpha: 0.1,
    color: [186, 230, 253],
    dashStep: 0,
    isHero: false,
    streak: { speed: 0.22, length: 0.62, phase: 4.5 },
  },
  {
    radiusRatio: 1.42,
    tiltX: 1.24,
    tiltY: -0.3,
    tiltZ: -0.34,
    spinX: -0.015,
    spinY: 0.035,
    spinZ: 0.008,
    lineWidth: 0.75,
    frontAlpha: 0.48,
    backAlpha: 0.09,
    color: [32, 184, 205],
    dashStep: 3, // Segmented aerospace telemetry arc
    isHero: false,
    streak: null,
  },
  {
    radiusRatio: 1.84,
    tiltX: 0.76,
    tiltY: 0.64,
    tiltZ: -0.62,
    spinX: 0.024,
    spinY: -0.018,
    spinZ: 0.014,
    lineWidth: 0.7,
    frontAlpha: 0.34,
    backAlpha: 0.07,
    color: [165, 243, 252],
    dashStep: 4,
    isHero: false,
    streak: { speed: 0.19, length: 0.55, phase: 1.3 },
  },
  {
    radiusRatio: 2.16,
    tiltX: 1.12,
    tiltY: -0.46,
    tiltZ: -0.5,
    spinX: -0.009,
    spinY: 0.016,
    spinZ: -0.006,
    lineWidth: 0.65,
    frontAlpha: 0.24,
    backAlpha: 0.05,
    color: [148, 163, 184],
    dashStep: 0,
    isHero: false,
    streak: null,
  },
  {
    radiusRatio: 1.26,
    tiltX: 0.96,
    tiltY: 0.28,
    tiltZ: 0.52,
    spinX: 0.028,
    spinY: 0.038,
    spinZ: -0.016,
    lineWidth: 0.8,
    frontAlpha: 0.52,
    backAlpha: 0.12,
    color: [45, 212, 191],
    dashStep: 0,
    isHero: true,
    streak: { speed: -0.42, length: 0.72, phase: 5.1 },
  },
  {
    radiusRatio: 1.62,
    tiltX: 0.48,
    tiltY: -0.78,
    tiltZ: 0.15,
    spinX: -0.014,
    spinY: -0.022,
    spinZ: 0.019,
    lineWidth: 0.6,
    frontAlpha: 0.28,
    backAlpha: 0.06,
    color: [32, 184, 205],
    dashStep: 5,
    isHero: false,
    streak: null,
  },
];

// Delicate internal meridian/great-circle arcs refracted inside the glass sphere
const INTERNAL_ARCS = [
  { rx: 0.42, ry: 0.18, rz: 0.25, speedY: 0.12, speedX: 0.04, alpha: 0.42, color: '165, 243, 252' },
  { rx: 1.18, ry: -0.52, rz: -0.32, speedY: -0.09, speedX: 0.06, alpha: 0.34, color: '45, 212, 191' },
  { rx: 0.82, ry: 1.04, rz: 0.44, speedY: 0.07, speedX: -0.05, alpha: 0.28, color: '224, 247, 250' },
  { rx: 1.48, ry: 0.34, rz: -0.68, speedY: -0.11, speedX: -0.03, alpha: 0.24, color: '32, 184, 205' },
  { rx: 0.22, ry: -0.94, rz: 0.88, speedY: 0.08, speedX: 0.05, alpha: 0.22, color: '148, 163, 184' },
];

const createParticles = (count = 220) => {
  const rand = createSeededRandom(20261231);
  const particles = [];

  for (let i = 0; i < count; i += 1) {
    const group = i < 140 ? 'orbit' : i < 192 ? 'drift' : 'constellation';

    if (group === 'orbit') {
      particles.push({
        group,
        angle: rand() * Math.PI * 2,
        radiusRatio: 1.14 + rand() * 1.16,
        speed: (0.04 + rand() * 0.09) * (rand() > 0.35 ? 1 : -1),
        tiltX: 0.65 + (rand() - 0.5) * 1.1,
        tiltY: (rand() - 0.5) * 1.25,
        tiltZ: -0.35 + (rand() - 0.5) * 0.9,
        verticalJitter: (rand() - 0.5) * 0.14,
        size: 0.55 + Math.pow(rand(), 2.2) * 1.9,
        alpha: 0.22 + rand() * 0.68,
        twinklePhase: rand() * Math.PI * 2,
        twinkleSpeed: 0.8 + rand() * 1.8,
        tone: rand() > 0.72 ? 'white' : rand() > 0.3 ? 'cyan' : 'teal',
      });
    } else if (group === 'drift') {
      // Diagonal volumetric dust wisps framing top-right & bottom-left
      const side = rand() > 0.5 ? 1 : -1;
      const along = side * (1.25 + rand() * 1.35);
      const spread = (rand() - 0.5) * 1.15;
      particles.push({
        group,
        baseX: along * 0.78 + spread * 0.36,
        baseY: -along * 0.56 + spread * 0.54,
        baseZ: (rand() - 0.5) * 1.5,
        driftSpeed: 0.25 + rand() * 0.45,
        driftAmp: 0.03 + rand() * 0.06,
        phase: rand() * Math.PI * 2,
        size: 0.45 + Math.pow(rand(), 2.4) * 1.65,
        alpha: 0.12 + rand() * 0.42,
        twinklePhase: rand() * Math.PI * 2,
        twinkleSpeed: 0.5 + rand() * 1.2,
        tone: rand() > 0.65 ? 'cyan' : 'teal',
      });
    } else {
      // Faint peripheral micro-nodes with delicate trailing hairlines
      const side = i % 2 === 0 ? 1 : -1;
      const angle = side === 1 ? -0.68 + (rand() - 0.5) * 0.95 : Math.PI - 0.62 + (rand() - 0.5) * 0.95;
      const dist = 1.65 + rand() * 0.95;
      particles.push({
        group,
        baseX: Math.cos(angle) * dist,
        baseY: Math.sin(angle) * dist,
        baseZ: (rand() - 0.5) * 0.95,
        driftSpeed: 0.18 + rand() * 0.28,
        driftAmp: 0.025 + rand() * 0.035,
        phase: rand() * Math.PI * 2,
        size: 0.75 + rand() * 1.15,
        alpha: 0.2 + rand() * 0.38,
        twinklePhase: rand() * Math.PI * 2,
        twinkleSpeed: 0.6 + rand() * 1.1,
        tone: rand() > 0.5 ? 'cyan' : 'white',
      });
    }
  }

  return particles;
};

const PARTICLES = createParticles(220);

const toneRgb = (tone) => {
  if (tone === 'white') return '232, 248, 252';
  if (tone === 'cyan') return '103, 232, 249';
  return '32, 184, 205';
};

const OrbitalSphereCanvas = () => {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = null;

    // Smoothly lerped pointer parallax tilt
    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handlePointerMove = (event) => {
      if (prefersReducedMotion) return;
      const rect = container.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((event.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      pointer.targetX = Math.max(-1.2, Math.min(1.2, nx));
      pointer.targetY = Math.max(-1.2, Math.min(1.2, ny));
    };

    const handlePointerLeave = () => {
      pointer.targetX = 0;
      pointer.targetY = 0;
    };

    const handleReducedMotionChange = (event) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
        renderFrame(performance.now());
      } else if (!prefersReducedMotion && rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const project = (x, y, z, cx, cy, fov) => {
      const scale = fov / Math.max(fov * 0.35, fov - z);
      return {
        sx: cx + x * scale,
        sy: cy + y * scale,
        z,
        scale,
      };
    };

    const drawRingPass = (ring, t, pass, cx, cy, sphereRadius, fov, globalTiltX, globalTiltY) => {
      const r = sphereRadius * ring.radiusRatio;
      const rx = ring.tiltX + t * ring.spinX + globalTiltY * 0.14;
      const ry = ring.tiltY + t * ring.spinY + globalTiltX * 0.18;
      const rz = ring.tiltZ + t * ring.spinZ;

      const segments = 156;
      const [cr, cg, cb] = ring.color;
      const isFrontPass = pass === 'front';

      // Sample points along the 3D tilted ellipse
      const pts = [];
      for (let i = 0; i <= segments; i += 1) {
        const angle = (i / segments) * Math.PI * 2;
        const rotated = rotate3D(Math.cos(angle) * r, Math.sin(angle) * r, 0, rx, ry, rz);
        const projected = project(rotated.x, rotated.y, rotated.z, cx, cy, fov);
        pts.push({ ...projected, angle });
      }

      ctx.save();
      ctx.lineCap = 'round';

      // Optional subtle outer halo for hero rings in front pass
      if (isFrontPass && ring.isHero) {
        for (let i = 0; i < segments; i += 1) {
          const p0 = pts[i];
          const p1 = pts[i + 1];
          const midZ = (p0.z + p1.z) * 0.5;
          if (midZ < 0) continue;
          const depth = Math.min(1, midZ / r);
          const haloAlpha = depth * ring.frontAlpha * 0.18;
          if (haloAlpha < 0.01) continue;

          ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${haloAlpha.toFixed(3)})`;
          ctx.lineWidth = ring.lineWidth * 3.8 * p0.scale;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
      }

      // Main ultra-thin depth-faded ring stroke
      for (let i = 0; i < segments; i += 1) {
        if (ring.dashStep > 0 && i % (ring.dashStep * 2) >= ring.dashStep) {
          continue;
        }
        const p0 = pts[i];
        const p1 = pts[i + 1];
        const midZ = (p0.z + p1.z) * 0.5;
        if (isFrontPass ? midZ < 0 : midZ >= 0) continue;

        const normZ = Math.max(-1, Math.min(1, midZ / r));
        const alpha = isFrontPass
          ? ring.backAlpha + (ring.frontAlpha - ring.backAlpha) * Math.pow(Math.max(0, normZ), 0.72)
          : ring.backAlpha * (0.42 + 0.58 * (1 + normZ));

        ctx.strokeStyle = `rgba(${cr}, ${cg}, ${cb}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.45, ring.lineWidth * (isFrontPass ? 0.92 + 0.28 * normZ : 0.65));
        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.stroke();
      }

      // Traveling luminous streak (energy glint along ring path)
      if (ring.streak) {
        const headAngle = (ring.streak.phase + t * ring.streak.speed) % (Math.PI * 2);
        const streakLen = ring.streak.length;
        const streakSteps = 28;
        const dir = ring.streak.speed >= 0 ? 1 : -1;

        for (let s = 0; s < streakSteps; s += 1) {
          const frac0 = s / streakSteps;
          const frac1 = (s + 1) / streakSteps;
          const a0 = headAngle - dir * frac0 * streakLen;
          const a1 = headAngle - dir * frac1 * streakLen;

          const p0r = rotate3D(Math.cos(a0) * r, Math.sin(a0) * r, 0, rx, ry, rz);
          const p1r = rotate3D(Math.cos(a1) * r, Math.sin(a1) * r, 0, rx, ry, rz);
          const midZ = (p0r.z + p1r.z) * 0.5;
          if (isFrontPass ? midZ < 0 : midZ >= 0) continue;

          const p0 = project(p0r.x, p0r.y, p0r.z, cx, cy, fov);
          const p1 = project(p1r.x, p1r.y, p1r.z, cx, cy, fov);
          const fade = Math.pow(1 - frac0, 1.9);
          const depthBoost = isFrontPass ? 0.65 + 0.35 * Math.min(1, midZ / r) : 0.16;

          ctx.strokeStyle = `rgba(220, 252, 255, ${(fade * depthBoost * 0.9).toFixed(3)})`;
          ctx.lineWidth = (1.1 + fade * 1.4) * (isFrontPass ? 1 : 0.7);
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }

        // Crisp glowing glint dot at streak head when on front half
        const head3D = rotate3D(Math.cos(headAngle) * r, Math.sin(headAngle) * r, 0, rx, ry, rz);
        if (isFrontPass && head3D.z >= 0) {
          const hp = project(head3D.x, head3D.y, head3D.z, cx, cy, fov);
          const headGlow = ctx.createRadialGradient(hp.sx, hp.sy, 0, hp.sx, hp.sy, 8);
          headGlow.addColorStop(0, 'rgba(244, 255, 255, 0.95)');
          headGlow.addColorStop(0.35, `rgba(${cr}, ${cg}, ${cb}, 0.55)`);
          headGlow.addColorStop(1, 'rgba(32, 184, 205, 0)');
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(hp.sx, hp.sy, 8, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.restore();
    };

    const drawGlassCore = (t, cx, cy, sphereRadius, fov, globalTiltX, globalTiltY) => {
      ctx.save();

      // Subtle outer volumetric halo behind rim
      const outerHalo = ctx.createRadialGradient(
        cx,
        cy,
        sphereRadius * 0.72,
        cx,
        cy,
        sphereRadius * 1.52
      );
      outerHalo.addColorStop(0, 'rgba(32, 184, 205, 0.22)');
      outerHalo.addColorStop(0.45, 'rgba(45, 212, 191, 0.08)');
      outerHalo.addColorStop(1, 'rgba(9, 10, 12, 0)');
      ctx.fillStyle = outerHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius * 1.52, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior to the glass sphere
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius, 0, Math.PI * 2);
      ctx.save();
      ctx.clip();

      // Deep dark translucent obsidian glass base
      const baseGrad = ctx.createRadialGradient(
        cx + sphereRadius * 0.26,
        cy - sphereRadius * 0.28,
        sphereRadius * 0.08,
        cx,
        cy,
        sphereRadius * 1.08
      );
      baseGrad.addColorStop(0, 'rgba(26, 46, 56, 0.78)');
      baseGrad.addColorStop(0.38, 'rgba(11, 18, 24, 0.88)');
      baseGrad.addColorStop(0.76, 'rgba(6, 9, 13, 0.94)');
      baseGrad.addColorStop(1, 'rgba(15, 36, 44, 0.9)');
      ctx.fillStyle = baseGrad;
      ctx.fillRect(cx - sphereRadius, cy - sphereRadius, sphereRadius * 2, sphereRadius * 2);

      // Drifting volumetric teal/cyan inner reflection (lower-left caustic core)
      const pulse = 0.92 + Math.sin(t * 0.85) * 0.08;
      const innerLeftX = cx - sphereRadius * (0.16 + Math.sin(t * 0.35) * 0.04) + globalTiltX * 10;
      const innerLeftY = cy + sphereRadius * (0.18 + Math.cos(t * 0.42) * 0.04) + globalTiltY * 10;
      const innerCore = ctx.createRadialGradient(
        innerLeftX,
        innerLeftY,
        sphereRadius * 0.04,
        innerLeftX,
        innerLeftY,
        sphereRadius * 0.76 * pulse
      );
      innerCore.addColorStop(0, 'rgba(165, 243, 252, 0.56)');
      innerCore.addColorStop(0.24, 'rgba(32, 184, 205, 0.42)');
      innerCore.addColorStop(0.58, 'rgba(45, 212, 191, 0.14)');
      innerCore.addColorStop(1, 'rgba(9, 10, 12, 0)');
      ctx.fillStyle = innerCore;
      ctx.fillRect(cx - sphereRadius, cy - sphereRadius, sphereRadius * 2, sphereRadius * 2);

      // Secondary upper-right teal glass bounce
      const bounceX = cx + sphereRadius * 0.28 + globalTiltX * 8;
      const bounceY = cy - sphereRadius * 0.22 + globalTiltY * 8;
      const innerBounce = ctx.createRadialGradient(
        bounceX,
        bounceY,
        sphereRadius * 0.02,
        bounceX,
        bounceY,
        sphereRadius * 0.62
      );
      innerBounce.addColorStop(0, 'rgba(103, 232, 249, 0.28)');
      innerBounce.addColorStop(0.5, 'rgba(32, 184, 205, 0.09)');
      innerBounce.addColorStop(1, 'rgba(9, 10, 12, 0)');
      ctx.fillStyle = innerBounce;
      ctx.fillRect(cx - sphereRadius, cy - sphereRadius, sphereRadius * 2, sphereRadius * 2);

      // Delicate 3D refracted glass meridians inside the sphere
      const arcSteps = 90;
      INTERNAL_ARCS.forEach((arc) => {
        const rx = arc.rx + t * arc.speedX + globalTiltY * 0.12;
        const ry = arc.ry + t * arc.speedY + globalTiltX * 0.16;
        const rz = arc.rz;
        const arcR = sphereRadius * 0.96;

        for (let i = 0; i < arcSteps; i += 1) {
          const a0 = (i / arcSteps) * Math.PI * 2;
          const a1 = ((i + 1) / arcSteps) * Math.PI * 2;
          const p0r = rotate3D(Math.cos(a0) * arcR, Math.sin(a0) * arcR, 0, rx, ry, rz);
          const p1r = rotate3D(Math.cos(a1) * arcR, Math.sin(a1) * arcR, 0, rx, ry, rz);
          const midZ = (p0r.z + p1r.z) * 0.5;
          const p0 = project(p0r.x, p0r.y, p0r.z, cx, cy, fov);
          const p1 = project(p1r.x, p1r.y, p1r.z, cx, cy, fov);

          const depthFactor = 0.22 + 0.78 * Math.max(0, (midZ + arcR) / (arcR * 2));
          ctx.strokeStyle = `rgba(${arc.color}, ${(arc.alpha * depthFactor).toFixed(3)})`;
          ctx.lineWidth = midZ > 0 ? 0.95 : 0.55;
          ctx.beginPath();
          ctx.moveTo(p0.sx, p0.sy);
          ctx.lineTo(p1.sx, p1.sy);
          ctx.stroke();
        }
      });

      // Curved specular glass highlight (top-right crescent)
      const specGrad = ctx.createRadialGradient(
        cx + sphereRadius * 0.34,
        cy - sphereRadius * 0.48,
        sphereRadius * 0.04,
        cx + sphereRadius * 0.24,
        cy - sphereRadius * 0.32,
        sphereRadius * 0.56
      );
      specGrad.addColorStop(0, 'rgba(244, 252, 255, 0.52)');
      specGrad.addColorStop(0.32, 'rgba(165, 243, 252, 0.16)');
      specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.ellipse(
        cx + sphereRadius * 0.28,
        cy - sphereRadius * 0.42,
        sphereRadius * 0.42,
        sphereRadius * 0.24,
        0.55,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Subtle inner dark vignette for real glass thickness
      const rimShadow = ctx.createRadialGradient(
        cx,
        cy,
        sphereRadius * 0.62,
        cx,
        cy,
        sphereRadius * 1.02
      );
      rimShadow.addColorStop(0, 'rgba(0, 0, 0, 0)');
      rimShadow.addColorStop(0.84, 'rgba(4, 10, 14, 0.36)');
      rimShadow.addColorStop(1, 'rgba(45, 212, 191, 0.26)');
      ctx.fillStyle = rimShadow;
      ctx.fillRect(cx - sphereRadius, cy - sphereRadius, sphereRadius * 2, sphereRadius * 2);

      ctx.restore(); // End sphere clip

      // Delicate Fresnel outer glass rim stroke
      const rimStroke = ctx.createLinearGradient(
        cx - sphereRadius,
        cy + sphereRadius,
        cx + sphereRadius,
        cy - sphereRadius
      );
      rimStroke.addColorStop(0, 'rgba(32, 184, 205, 0.42)');
      rimStroke.addColorStop(0.35, 'rgba(148, 163, 184, 0.14)');
      rimStroke.addColorStop(0.7, 'rgba(103, 232, 249, 0.28)');
      rimStroke.addColorStop(1, 'rgba(244, 252, 255, 0.56)');

      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    };

    const drawParticlesPass = (particles, t, pass, cx, cy, sphereRadius, fov, globalTiltX, globalTiltY) => {
      const isFrontPass = pass === 'front';
      const constellationPts = [];

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        let x = 0;
        let y = 0;
        let z = 0;

        if (p.group === 'orbit') {
          const angle = p.angle + t * p.speed;
          const r = sphereRadius * p.radiusRatio;
          const localY = Math.sin(angle) * r;
          const localZ = Math.sin(angle * 2 + p.twinklePhase) * sphereRadius * p.verticalJitter;
          const rotated = rotate3D(
            Math.cos(angle) * r,
            localY,
            localZ,
            p.tiltX + globalTiltY * 0.15,
            p.tiltY + globalTiltX * 0.2 + t * 0.015,
            p.tiltZ
          );
          x = rotated.x;
          y = rotated.y;
          z = rotated.z;
        } else {
          const drift = Math.sin(t * p.driftSpeed + p.phase) * p.driftAmp * sphereRadius;
          const rotated = rotate3D(
            p.baseX * sphereRadius + drift,
            p.baseY * sphereRadius + Math.cos(t * p.driftSpeed * 0.9 + p.phase) * drift,
            p.baseZ * sphereRadius,
            globalTiltY * 0.12,
            globalTiltX * 0.15 + Math.sin(t * 0.05) * 0.06,
            0
          );
          x = rotated.x;
          y = rotated.y;
          z = rotated.z;
        }

        if (isFrontPass ? z < 0 : z >= 0) continue;

        const proj = project(x, y, z, cx, cy, fov);
        const depthNorm = Math.max(0, Math.min(1, (z + sphereRadius * 2.2) / (sphereRadius * 4.4)));
        const twinkle = 0.72 + 0.28 * Math.sin(t * p.twinkleSpeed + p.twinklePhase);
        const alpha = p.alpha * twinkle * (isFrontPass ? 0.45 + 0.55 * depthNorm : 0.18 + 0.32 * depthNorm);
        const radius = Math.max(0.4, p.size * proj.scale * (isFrontPass ? 1 : 0.78));

        const rgb = toneRgb(p.tone);

        if (p.group === 'constellation') {
          constellationPts.push({ sx: proj.sx, sy: proj.sy, alpha });
        }

        // Subtle soft glow for brighter micro-nodes
        if (radius > 1.25 && isFrontPass) {
          const glow = ctx.createRadialGradient(proj.sx, proj.sy, 0, proj.sx, proj.sy, radius * 3.6);
          glow.addColorStop(0, `rgba(${rgb}, ${(alpha * 0.52).toFixed(3)})`);
          glow.addColorStop(1, 'rgba(32, 184, 205, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(proj.sx, proj.sy, radius * 3.6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(proj.sx, proj.sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ultra-faint peripheral dust connections matching the Stitch atmospheric edges
      if (constellationPts.length > 1) {
        const maxDist = sphereRadius * 0.62;
        const maxDistSq = maxDist * maxDist;
        ctx.lineWidth = 0.55;
        for (let i = 0; i < constellationPts.length; i += 1) {
          for (let j = i + 1; j < constellationPts.length; j += 1) {
            const a = constellationPts[i];
            const b = constellationPts[j];
            const dx = a.sx - b.sx;
            const dy = a.sy - b.sy;
            const distSq = dx * dx + dy * dy;
            if (distSq > maxDistSq) continue;
            const ratio = 1 - Math.sqrt(distSq) / maxDist;
            const lineAlpha = ratio * Math.min(a.alpha, b.alpha) * 0.28;
            if (lineAlpha < 0.015) continue;
            ctx.strokeStyle = `rgba(103, 232, 249, ${lineAlpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();
          }
        }
      }
    };

    const drawAtmosphere = (cx, cy, sphereRadius) => {
      // Primary soft diagonal teal atmospheric mist
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.62);
      const mist = ctx.createRadialGradient(0, 0, sphereRadius * 0.2, 0, 0, sphereRadius * 2.55);
      mist.addColorStop(0, 'rgba(32, 184, 205, 0.16)');
      mist.addColorStop(0.42, 'rgba(45, 212, 191, 0.06)');
      mist.addColorStop(1, 'rgba(9, 10, 12, 0)');
      ctx.scale(1.25, 0.72);
      ctx.fillStyle = mist;
      ctx.beginPath();
      ctx.arc(0, 0, sphereRadius * 2.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (timeMs) => {
      const t = prefersReducedMotion ? 1.8 : timeMs * 0.001;

      // Smoothly lerp pointer parallax tilt
      pointer.currentX += (pointer.targetX - pointer.currentX) * 0.05;
      pointer.currentY += (pointer.targetY - pointer.currentY) * 0.05;

      const cx = width * 0.5;
      const cy = height * 0.5;
      const sphereRadius = Math.min(width, height) * 0.21;
      const fov = sphereRadius * 5.6;

      ctx.clearRect(0, 0, width, height);

      drawAtmosphere(cx, cy, sphereRadius);

      // Pass 1: Background particles & back arcs (behind the glass core)
      drawParticlesPass(PARTICLES, t, 'back', cx, cy, sphereRadius, fov, pointer.currentX, pointer.currentY);
      RING_CONFIGS.forEach((ring) => {
        drawRingPass(ring, t, 'back', cx, cy, sphereRadius, fov, pointer.currentX, pointer.currentY);
      });

      // Pass 2: Central translucent dark glass core with volumetric inner glow
      drawGlassCore(t, cx, cy, sphereRadius, fov, pointer.currentX, pointer.currentY);

      // Pass 3: Foreground ring arcs, glowing streaks & front micro-particles
      RING_CONFIGS.forEach((ring) => {
        drawRingPass(ring, t, 'front', cx, cy, sphereRadius, fov, pointer.currentX, pointer.currentY);
      });
      drawParticlesPass(PARTICLES, t, 'front', cx, cy, sphereRadius, fov, pointer.currentX, pointer.currentY);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    updateSize();
    renderFrame(performance.now());

    const resizeObserver = new ResizeObserver(() => {
      updateSize();
      if (prefersReducedMotion) {
        renderFrame(performance.now());
      }
    });
    resizeObserver.observe(container);

    const parentPanel = container.closest('aside') || container;
    parentPanel.addEventListener('pointermove', handlePointerMove, { passive: true });
    parentPanel.addEventListener('pointerleave', handlePointerLeave);
    reducedMotionQuery.addEventListener('change', handleReducedMotionChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      parentPanel.removeEventListener('pointermove', handlePointerMove);
      parentPanel.removeEventListener('pointerleave', handlePointerLeave);
      reducedMotionQuery.removeEventListener('change', handleReducedMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full min-h-[340px] select-none"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="pointer-events-none block h-full w-full" />
    </div>
  );
};

export default OrbitalSphereCanvas;
