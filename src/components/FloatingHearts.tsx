import React, { useEffect, useRef, useState } from 'react';

interface Heart {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  hue: number;
  opacity: number;
  bobPhase: number;
  bobSpeed: number;
}

interface Spark {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  shape: 'dot' | 'star' | 'shard';
  rot: number;
  rotSpeed: number;
}

const HEART_COLORS = [
  { fill: '#F28B9C', glow: 'rgba(242,139,156,0.55)' },
  { fill: '#F9C6CF', glow: 'rgba(249,198,207,0.5)' },
  { fill: '#F5CFA0', glow: 'rgba(245,207,160,0.5)' },
  { fill: '#E57399', glow: 'rgba(229,115,153,0.55)' },
  { fill: '#C8A2E8', glow: 'rgba(200,162,232,0.45)' },
];

const CRACKER_COLORS = [
  '#F28B9C',
  '#F5CFA0',
  '#FFF7F9',
  '#F9C6CF',
  '#7CE3B0',
  '#C8A2E8',
  '#FFD700',
  '#FF8FAB',
];

let nextHeartId = 1;
let nextSparkId = 1;

function rand(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** Keep hearts in side gutters so they don't sit under game cards. */
function gutterX(w: number, size: number) {
  const contentWidth = Math.min(w - 24, w < 640 ? w * 0.88 : 720);
  const gutter = Math.max(size + 8, (w - contentWidth) / 2);
  // Prefer left or right margin
  if (Math.random() < 0.5) {
    return rand(size * 0.4, Math.max(size * 0.5, gutter));
  }
  return rand(Math.min(w - gutter, w - size), w - size * 0.4);
}

function createHeart(w: number, h: number, fromEdge = false): Heart {
  const size = rand(30, 52);
  let x = gutterX(w, size);
  let y = rand(size, Math.max(size + 1, h - size));

  if (fromEdge) {
    const edge = Math.floor(Math.random() * 4);
    if (edge === 0) {
      x = gutterX(w, size);
      y = -size;
    } else if (edge === 1) {
      x = w + size;
      y = rand(0, h);
    } else if (edge === 2) {
      x = gutterX(w, size);
      y = h + size;
    } else {
      x = -size;
      y = rand(0, h);
    }
  }

  const speed = rand(0.18, 0.55);
  const angle = rand(0, Math.PI * 2);

  return {
    id: nextHeartId++,
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    size,
    rot: rand(-20, 20),
    rotSpeed: rand(-0.35, 0.35),
    hue: Math.floor(rand(0, HEART_COLORS.length)),
    opacity: rand(0.55, 0.95),
    bobPhase: rand(0, Math.PI * 2),
    bobSpeed: rand(0.015, 0.035),
  };
}

function createBurst(x: number, y: number): Spark[] {
  const count = 18 + Math.floor(Math.random() * 10);
  const sparks: Spark[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rand(0, Math.PI * 2);
    const speed = rand(2.2, 7.5);
    sparks.push({
      id: nextSparkId++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - rand(1, 3),
      life: 1,
      maxLife: rand(0.55, 1),
      size: rand(3, 8),
      color: CRACKER_COLORS[Math.floor(Math.random() * CRACKER_COLORS.length)],
      shape: (['dot', 'star', 'shard'] as const)[Math.floor(Math.random() * 3)],
      rot: rand(0, 360),
      rotSpeed: rand(-8, 8),
    });
  }
  return sparks;
}

function targetHeartCount(w: number) {
  if (w < 420) return 7;
  if (w < 768) return 9;
  return 12;
}

export const FloatingHearts: React.FC = () => {
  const layerRef = useRef<HTMLDivElement>(null);
  const heartsRef = useRef<Heart[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const rafRef = useRef<number>(0);
  const respawnTimers = useRef<number[]>([]);
  const [tick, setTick] = useState(0);
  const [heartIds, setHeartIds] = useState<number[]>([]);

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const count = targetHeartCount(w);
    heartsRef.current = Array.from({ length: count }, () => createHeart(w, h));
    setHeartIds(heartsRef.current.map((heart) => heart.id));

    let last = performance.now();
    let renderAccum = 0;

    const frame = (now: number) => {
      const dt = Math.min(32, now - last) / 16.67;
      last = now;
      const width = window.innerWidth;
      const height = window.innerHeight;

      const contentWidth = Math.min(width - 24, width < 640 ? width * 0.88 : 720);
      const gutter = Math.max(40, (width - contentWidth) / 2);
      const leftBound = gutter;
      const rightBound = width - gutter;

      for (const heart of heartsRef.current) {
        heart.bobPhase += heart.bobSpeed * dt;
        heart.x += heart.vx * dt;
        heart.y += heart.vy * dt + Math.sin(heart.bobPhase) * 0.35 * dt;
        heart.rot += heart.rotSpeed * dt;

        // Softly steer away from the central card column
        if (heart.x > leftBound && heart.x < rightBound) {
          const mid = (leftBound + rightBound) / 2;
          heart.vx += heart.x < mid ? -0.12 * dt : 0.12 * dt;
        }

        if (heart.x < -heart.size) heart.x = width + heart.size;
        if (heart.x > width + heart.size) heart.x = -heart.size;
        if (heart.y < -heart.size) heart.y = height + heart.size;
        if (heart.y > height + heart.size) heart.y = -heart.size;

        if (Math.random() < 0.01) {
          heart.vx += rand(-0.08, 0.08);
          heart.vy += rand(-0.08, 0.08);
          const speed = Math.hypot(heart.vx, heart.vy);
          if (speed > 0.7) {
            heart.vx = (heart.vx / speed) * 0.7;
            heart.vy = (heart.vy / speed) * 0.7;
          }
          if (speed < 0.12) {
            const a = rand(0, Math.PI * 2);
            heart.vx = Math.cos(a) * 0.25;
            heart.vy = Math.sin(a) * 0.25;
          }
        }
      }

      const alive: Spark[] = [];
      for (const s of sparksRef.current) {
        s.vy += 0.12 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.985;
        s.rot += s.rotSpeed * dt;
        s.life -= (0.016 * dt) / s.maxLife;
        if (s.life > 0) alive.push(s);
      }
      sparksRef.current = alive;

      renderAccum += dt;
      if (renderAccum >= 1) {
        renderAccum = 0;
        setTick((t) => t + 1);
      }

      rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);

    const onResize = () => {
      const need = targetHeartCount(window.innerWidth);
      while (heartsRef.current.length < need) {
        heartsRef.current.push(createHeart(window.innerWidth, window.innerHeight, true));
      }
      setHeartIds(heartsRef.current.map((heart) => heart.id));
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', onResize);
      respawnTimers.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const popHeart = (id: number, clientX: number, clientY: number) => {
    const heart = heartsRef.current.find((h) => h.id === id);
    if (!heart) return;

    const layer = layerRef.current;
    const rect = layer?.getBoundingClientRect();
    const bx = rect ? clientX - rect.left : heart.x;
    const by = rect ? clientY - rect.top : heart.y;

    sparksRef.current.push(...createBurst(bx, by));
    heartsRef.current = heartsRef.current.filter((h) => h.id !== id);
    setHeartIds(heartsRef.current.map((h) => h.id));
    setTick((t) => t + 1);

    const delay = 900 + Math.random() * 1600;
    const targetOpacity = rand(0.55, 0.95);
    const timer = window.setTimeout(() => {
      const next = createHeart(window.innerWidth, window.innerHeight, true);
      next.opacity = 0;
      heartsRef.current.push(next);
      setHeartIds(heartsRef.current.map((h) => h.id));

      const fadeStart = performance.now();
      const fade = (now: number) => {
        const t = Math.min(1, (now - fadeStart) / 700);
        const found = heartsRef.current.find((h) => h.id === next.id);
        if (found) found.opacity = t * targetOpacity;
        if (t < 1) requestAnimationFrame(fade);
      };
      requestAnimationFrame(fade);
    }, delay);
    respawnTimers.current.push(timer);
  };

  void tick;

  return (
    <div
      ref={layerRef}
      className="floating-hearts-layer"
      aria-hidden="true"
    >
      {/* Soft living glow blobs */}
      <div className="floating-glow floating-glow-a" />
      <div className="floating-glow floating-glow-b" />
      <div className="floating-glow floating-glow-c" />

      {heartIds.map((id) => {
        const heart = heartsRef.current.find((h) => h.id === id);
        if (!heart) return null;
        const color = HEART_COLORS[heart.hue % HEART_COLORS.length];
        const hit = Math.max(48, heart.size + 20); // phone-friendly tap target

        return (
          <button
            key={id}
            type="button"
            className="floating-heart"
            aria-label="Pop heart"
            style={{
              left: heart.x,
              top: heart.y,
              width: hit,
              height: hit,
              marginLeft: -hit / 2,
              marginTop: -hit / 2,
              opacity: heart.opacity,
              color: color.fill,
              filter: `drop-shadow(0 0 10px ${color.glow})`,
              transform: `rotate(${heart.rot}deg)`,
              fontSize: heart.size,
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              e.stopPropagation();
              popHeart(id, e.clientX, e.clientY);
            }}
          >
            <span className="floating-heart-glyph" style={{ fontSize: heart.size }}>
              ♥
            </span>
          </button>
        );
      })}

      {sparksRef.current.map((s) => (
        <span
          key={s.id}
          className={`floating-spark floating-spark-${s.shape}`}
          style={{
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            marginLeft: -s.size / 2,
            marginTop: -s.size / 2,
            opacity: Math.max(0, s.life),
            backgroundColor: s.shape === 'star' ? 'transparent' : s.color,
            color: s.color,
            transform: `rotate(${s.rot}deg) scale(${0.6 + s.life * 0.6})`,
            boxShadow: s.shape === 'dot' ? `0 0 6px ${s.color}` : undefined,
          }}
        >
          {s.shape === 'star' ? '✦' : s.shape === 'shard' ? '' : ''}
        </span>
      ))}
    </div>
  );
};
