import { useEffect, useRef } from 'react';
import type { ThemeShade } from '../types/theme';

interface NetworkGlobeCanvasProps {
  reducedMotion: boolean;
  theme: ThemeShade;
}

interface GlobePoint {
  x: number;
  y: number;
  z: number;
  isAccent: boolean;
}

interface AmbientNode {
  xFrac: number;
  yFrac: number;
  vx: number;
  vy: number;
  accent: boolean;
}

export function NetworkGlobeCanvas({ reducedMotion, theme }: NetworkGlobeCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const styles = getComputedStyle(document.documentElement);
    const nodeRgb = styles.getPropertyValue('--globe-node').trim() || '242, 241, 237';
    const accentRgb = styles.getPropertyValue('--globe-accent').trim() || '242, 138, 36';

    // Geodesic micro-dot globe points
    const points: GlobePoint[] = [];
    const total = 420;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      points.push({
        x: Math.cos(theta) * radius,
        y,
        z: Math.sin(theta) * radius,
        isAccent: i % 13 === 0,
      });
    }

    // Outer constellation network nodes spanning behind headline & portrait
    const ambientNodes: AmbientNode[] = Array.from({ length: 34 }, (_, idx) => ({
      xFrac: 0.12 + ((idx * 37) % 85) / 100,
      yFrac: 0.08 + ((idx * 53) % 82) / 100,
      vx: ((idx % 2 === 0 ? 1 : -1) * (0.00004 + (idx % 5) * 0.000012)),
      vy: ((idx % 3 === 0 ? 1 : -1) * (0.00003 + (idx % 4) * 0.00001)),
      accent: idx % 3 !== 0,
    }));

    let animationFrameId = 0;
    let angle = 0.55;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const isDesktop = width >= 900;
      const cx = isDesktop ? width * 0.74 : width * 0.52;
      const cy = isDesktop ? height * 0.46 : height * 0.56;
      const r = Math.min(width, height) * (isDesktop ? 0.37 : 0.34);

      // Subtle atmospheric rim halo behind the globe / portrait shoulder
      const glow = ctx.createRadialGradient(
        cx - r * 0.45,
        cy - r * 0.25,
        r * 0.05,
        cx - r * 0.2,
        cy,
        r * 1.45
      );
      glow.addColorStop(0, `rgba(${accentRgb}, 0.22)`);
      glow.addColorStop(0.45, `rgba(${accentRgb}, 0.07)`);
      glow.addColorStop(1, `rgba(${accentRgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Draw outer constellation lines & warm micro-nodes
      for (let i = 0; i < ambientNodes.length; i++) {
        const n1 = ambientNodes[i];
        const x1 = n1.xFrac * width;
        const y1 = n1.yFrac * height;

        for (let j = i + 1; j < ambientNodes.length; j++) {
          const n2 = ambientNodes[j];
          const x2 = n2.xFrac * width;
          const y2 = n2.yFrac * height;
          const dist = Math.hypot(x2 - x1, y2 - y1);
          const maxDist = isDesktop ? 220 : 150;
          if (dist < maxDist) {
            const lineAlpha = (1 - dist / maxDist) * 0.24;
            ctx.strokeStyle =
              n1.accent || n2.accent
                ? `rgba(${accentRgb}, ${lineAlpha})`
                : `rgba(${nodeRgb}, ${lineAlpha * 0.65})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
          }
        }

        ctx.fillStyle = n1.accent
          ? `rgba(${accentRgb}, 0.65)`
          : `rgba(${nodeRgb}, 0.32)`;
        ctx.beginPath();
        ctx.arc(x1, y1, n1.accent ? 2 : 1.3, 0, Math.PI * 2);
        ctx.fill();

        if (!reducedMotion) {
          n1.xFrac += n1.vx;
          n1.yFrac += n1.vy;
          if (n1.xFrac < 0.05 || n1.xFrac > 0.96) n1.vx *= -1;
          if (n1.yFrac < 0.05 || n1.yFrac > 0.94) n1.vy *= -1;
        }
      }

      // Project 3D geodesic sphere
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      const tilt = 0.22;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);

      const projected = points.map((p) => {
        const rx = p.x * cosA - p.z * sinA;
        const rz = p.x * sinA + p.z * cosA;
        const ry = p.y * cosT - rz * sinT;
        const fz = p.y * sinT + rz * cosT;
        const depth = (fz + 1.35) / 2.35;
        return {
          px: cx + rx * r,
          py: cy + ry * r,
          fz,
          depth,
          isAccent: p.isAccent,
        };
      });

      // Sphere rim outline arc for subtle editorial precision
      ctx.strokeStyle = `rgba(${accentRgb}, 0.18)`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle wireframe links between front-facing accent nodes
      ctx.lineWidth = 0.65;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        if (a.fz < -0.15 || !a.isAccent) continue;
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          if (b.fz < -0.15) continue;
          const dx = a.px - b.px;
          const dy = a.py - b.py;
          const distSq = dx * dx + dy * dy;
          if (distSq < 3400) {
            const alpha = (1 - distSq / 3400) * 0.28 * Math.min(a.depth, b.depth);
            ctx.strokeStyle = `rgba(${accentRgb}, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.px, a.py);
            ctx.lineTo(b.px, b.py);
            ctx.stroke();
          }
        }
      }

      // Draw fine globe surface dots
      for (const p of projected) {
        const radius = p.isAccent ? 2.1 : 1.15;
        const alpha = Math.max(0.08, p.depth * (p.fz > 0 ? 0.72 : 0.25));
        ctx.fillStyle = p.isAccent
          ? `rgba(${accentRgb}, ${Math.min(0.95, alpha + 0.12)})`
          : `rgba(${nodeRgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.px, p.py, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reducedMotion) {
        angle += 0.0018;
        animationFrameId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [reducedMotion, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="w-full h-full block pointer-events-none"
    />
  );
}
