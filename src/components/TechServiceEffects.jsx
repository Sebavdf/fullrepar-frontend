import { useEffect, useRef, useImperativeHandle, forwardRef, useCallback } from 'react';

const DEFAULT_ICONS = ['🔧', '⚙️', '💪', '🧑‍🔧', '🧊', '🧺'];
const MAX_PARTICLES = 10;

const TechServiceEffects = forwardRef(function TechServiceEffects(
  { icons = DEFAULT_ICONS },
  ref
) {
  const canvasRef = useRef(null);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const runningRef = useRef(false);

  const stepFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      runningRef.current = false;
      return;
    }

    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const next = [];
    for (const p of particlesRef.current) {
      if (p.mode === 'explode') {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.985;
        p.alpha -= 0.022;
      } else {
        p.swayPhase += 0.06;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.6;
        p.y += p.vy;
        p.vy = Math.min(p.vy + p.gravity, 5.5);
        if (p.y > canvas.height * 0.72) {
          p.alpha -= 0.03;
        }
      }

      p.rotation += p.vRot;

      if (p.alpha > 0.03 && p.y < canvas.height + 60) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.font = `${p.size}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.icon, 0, 0);
        ctx.restore();
        next.push(p);
      }
    }

    particlesRef.current = next;

    if (particlesRef.current.length > 0) {
      rafRef.current = requestAnimationFrame(stepFrame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      runningRef.current = false;
      rafRef.current = null;
    }
  }, []);

  const ensureLoop = useCallback(() => {
    if (!runningRef.current && particlesRef.current.length > 0) {
      runningRef.current = true;
      rafRef.current = requestAnimationFrame(stepFrame);
    }
  }, [stepFrame]);

  const pushTrimmed = (newItems) => {
    const combined = [...particlesRef.current, ...newItems];
    particlesRef.current = combined.slice(-MAX_PARTICLES);
    ensureLoop();
  };

  const explode = (originX, originY, count = 18) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const x = originX ?? canvas.width / 2;
    const y = originY ?? canvas.height / 2;
    const items = [];

    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 3.5 + Math.random() * 7.5;
      items.push({
        mode: 'explode',
        icon: icons[i % icons.length],
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 18 + Math.random() * 10,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.18,
        alpha: 1,
        gravity: 0.32,
      });
    }

    pushTrimmed(items);
  };

  const rain = (count = 15) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const items = [];
    for (let i = 0; i < count; i++) {
      items.push({
        mode: 'rain',
        icon: icons[i % icons.length],
        x: Math.random() * canvas.width,
        y: -25 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 1.4,
        vy: 2.2 + Math.random() * 2.8,
        swayPhase: Math.random() * Math.PI * 2,
        size: 50 + Math.random() * 10,
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.06,
        alpha: 1,
        gravity: 0.025,
      });
    }

    pushTrimmed(items);
  };

  useImperativeHandle(ref, () => ({
    explode,
    rain,
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    return () => {
      runningRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 9999,
      }}
    />
  );
});

export default TechServiceEffects;