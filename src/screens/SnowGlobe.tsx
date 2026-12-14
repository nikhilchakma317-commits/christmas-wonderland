import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '../components/Icon';
import { SafeImage } from '../components/SafeImage';
import { STITCH_IMAGES } from '../data/assets';
import { playMusicBoxNote } from '../utils/audio';

interface SnowGlobeProps {
  onBack: () => void;
}

interface GlobeFlake {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  opacity: number;
}

const MELODY = [392, 440, 392, 329.6, 392, 440, 392, 329.6, 587.3, 493.9, 523.3, 392];

export const SnowGlobe: React.FC<SnowGlobeProps> = ({ onBack }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flakesRef = useRef<GlobeFlake[]>([]);
  const turbulenceRef = useRef(0);
  const draggingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const [flakeCount, setFlakeCount] = useState(160);
  const [warmGlow, setWarmGlow] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [statusText, setStatusText] = useState(
    'Tip: Drag your cursor or finger across the glass sphere to swirl the snow directly.'
  );

  const createFlakes = useCallback((count: number) => {
    const size = 384;
    flakesRef.current = Array.from({ length: count }, () => ({
      x: Math.random() * size,
      y: Math.random() * size,
      vx: (Math.random() - 0.5) * 0.4,
      vy: Math.random() * 0.9 + 0.3,
      r: Math.random() * 2.5 + 1.1,
      opacity: Math.random() * 0.65 + 0.3,
    }));
  }, []);

  useEffect(() => {
    createFlakes(flakeCount);
  }, [createFlakes, flakeCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const cx = canvas.width / 2;
      const cy = canvas.height / 2;
      const radius = canvas.width / 2 - 4;

      for (const f of flakesRef.current) {
        f.vx *= 0.97;
        f.vy = f.vy * 0.96 + 0.045;
        if (turbulenceRef.current > 0.2) {
          f.vx += (Math.random() - 0.5) * 0.18;
        }
        f.x += f.vx;
        f.y += f.vy;

        const dx = f.x - cx;
        const dy = f.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > radius) {
          const nx = dx / dist;
          const ny = dy / dist;
          f.x = cx + nx * (radius - 2);
          f.y = cy + ny * (radius - 2);
          f.vx *= -0.4;
          f.vy *= -0.3;
        }
        if (f.y > canvas.height - 26 && turbulenceRef.current < 0.4) {
          f.y = 24 + Math.random() * 30;
          f.x = cx + (Math.random() - 0.5) * (radius * 1.3);
          f.vy = Math.random() * 0.6 + 0.25;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(248, 250, 252, ${f.opacity})`;
        ctx.fill();
      }
      turbulenceRef.current *= 0.97;
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!musicPlaying) return;
    let step = 0;
    const timer = setInterval(() => {
      playMusicBoxNote(MELODY[step % MELODY.length], 0.045);
      step++;
    }, 560);
    return () => clearInterval(timer);
  }, [musicPlaying]);

  const shakeGlobe = (power = 7.5) => {
    turbulenceRef.current = Math.min(14, turbulenceRef.current + power);
    for (const f of flakesRef.current) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (Math.random() * 0.7 + 0.4) * power;
      f.vx += Math.cos(angle) * speed;
      f.vy += Math.sin(angle) * speed - 1.8;
    }
    setTiltDeg(-5);
    setTimeout(() => setTiltDeg(4), 110);
    setTimeout(() => setTiltDeg(0), 240);
    setStatusText('Swirling winter flurry! Watch the snow settle softly over the village.');
  };

  return (
    <div className="relative min-h-screen flex flex-col overflow-x-hidden bg-dark-surface pb-28">
      <header className="sticky top-0 z-40 w-full bg-dark-surface/85 backdrop-blur-md border-b border-accent/20">
        <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-dark-outline-variant/60 text-dark-on-surface hover:border-accent hover:text-accent font-label text-label-sm transition-colors duration-state-change shrink-0 whitespace-nowrap"
            >
              <Icon name="arrow_back" className="w-4 h-4" />
              <span>Village Home</span>
            </button>
            <div className="flex items-center gap-gutter-sm">
              <Icon name="snowing" className="w-6 h-6 text-accent" />
              <span className="font-headline text-title-lg md:text-headline-md text-snow-white tracking-tight whitespace-nowrap">
                Snow Globe Garden
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMusicPlaying((prev) => !prev)}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-dark-surface-container-high border border-accent/40 text-dark-tertiary hover:border-accent font-label text-label-sm transition-colors duration-state-change shrink-0 whitespace-nowrap"
          >
            <Icon name="music_note" className="w-4 h-4" />
            <span>{musicPlaying ? 'Pause Music Box' : 'Play Music Box'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-gutter-lg py-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs max-w-2xl">
          <span className="font-label text-label-sm uppercase tracking-wider text-accent">
            Crystal Keepsake · Physics Snowfall
          </span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-snow-white text-balance">
            Interactive Snow Globe
          </h1>
          <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
            Drag across the glass dome or press Shake to send a flurry of golden-lit snow swirling
            around the miniature Christmas village inside.
          </p>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
          {/* Left: 3D-Styled Interactive Snow Globe */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center py-gutter-md">
            <div
              className="relative flex flex-col items-center select-none transition-transform duration-state-change"
              style={{
                transform:
                  tiltDeg !== 0 ? `rotate(${tiltDeg}deg) scale(1.02)` : 'rotate(0deg) scale(1)',
              }}
            >
              {/* Glass Sphere */}
              <div
                role="application"
                aria-label="Interactive Snow Globe. Drag or click to shake."
                onPointerDown={(e) => {
                  draggingRef.current = true;
                  lastPosRef.current = { x: e.clientX, y: e.clientY };
                  shakeGlobe(4.5);
                }}
                onPointerMove={(e) => {
                  if (!draggingRef.current) return;
                  const dx = e.clientX - lastPosRef.current.x;
                  const dy = e.clientY - lastPosRef.current.y;
                  const speed = Math.hypot(dx, dy);
                  if (speed > 8) {
                    shakeGlobe(Math.min(5, speed * 0.12));
                    lastPosRef.current = { x: e.clientX, y: e.clientY };
                  }
                }}
                onPointerUp={() => {
                  draggingRef.current = false;
                }}
                onPointerLeave={() => {
                  draggingRef.current = false;
                }}
                className="relative w-72 h-72 sm:w-96 sm:h-96 rounded-full overflow-hidden border-2 border-accent/55 shadow-2xl cursor-grab active:cursor-grabbing bg-dark-surface-container-lowest touch-none"
              >
                <SafeImage
                  src={STITCH_IMAGES.snowGlobe}
                  alt="Miniature snowy Christmas village inside the crystal globe"
                  className="w-full h-full object-cover scale-105 pointer-events-none"
                  fallbackIcon="snowing"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-accent/15 transition-opacity duration-surface-enter"
                  style={{ opacity: warmGlow ? 0.6 : 0 }}
                />
                <canvas
                  ref={canvasRef}
                  width={384}
                  height={384}
                  className="pointer-events-none absolute inset-0 w-full h-full"
                />
                <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-transparent to-snow-white/25" />
                <div className="pointer-events-none absolute top-6 left-10 w-16 h-8 rounded-full bg-snow-white/30 -rotate-45 blur-sm" />
              </div>

              {/* Ornate Pedestal Base */}
              <div className="relative -mt-6 z-10 w-56 sm:w-72 rounded-t-md rounded-b-xl bg-dark-surface-container-high border-2 border-accent/60 px-gutter-lg py-gutter-md shadow-2xl text-center">
                <p className="font-headline text-title-lg text-accent tracking-wide">
                  Christmas Wonderland
                </p>
                <p className="font-label text-label-sm text-dark-on-surface-variant">
                  North Pole · 2026
                </p>
              </div>
            </div>
          </div>

          {/* Right: Globe Controls & Ambience */}
          <aside className="lg:col-span-5 rounded-xl bg-dark-surface-container/90 backdrop-blur-md border border-accent/30 p-gutter-xl shadow-2xl flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-snow-white">Globe Controls</h2>
              <p className="font-body text-body-md text-dark-on-surface-variant">
                Shake gently or vigorously—the snow swirls with realistic turbulence before settling
                softly onto the rooftops.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => shakeGlobe(8.5)}
                className="inline-flex items-center gap-gutter-xs px-gutter-xl py-gutter-sm rounded-full bg-christmas-red text-snow-white font-label text-label-lg border border-accent/50 shadow-lg hover:bg-dark-primary-container active:scale-95 transition-transform duration-state-change whitespace-nowrap"
              >
                <Icon name="cyclone" className="w-4 h-4" />
                <span>Shake Snow Globe</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  turbulenceRef.current = 0;
                  createFlakes(flakeCount);
                  setStatusText('Snow globe reset to a calm winter snowfall.');
                }}
                className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-dark-surface-container-high text-dark-on-surface font-label text-label-lg border border-dark-outline-variant/60 hover:border-accent transition-colors duration-state-change whitespace-nowrap"
              >
                <Icon name="refresh" className="w-4 h-4" />
                <span>Reset Globe</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-md pt-gutter-sm border-t border-dark-outline-variant/40">
              <label className="flex items-center justify-between gap-gutter-md cursor-pointer">
                <span className="font-label text-label-lg text-snow-white">
                  Warm Candlelight Glow
                </span>
                <input
                  type="checkbox"
                  checked={warmGlow}
                  onChange={(e) => setWarmGlow(e.target.checked)}
                  className="rounded text-christmas-red focus:ring-accent bg-dark-surface-container-lowest border-dark-outline-variant"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-lg text-snow-white">
                    Snowfall Density
                  </span>
                  <span className="font-label text-label-sm text-accent tabular-nums">
                    {flakeCount} Flakes
                  </span>
                </div>
                <input
                  type="range"
                  min={60}
                  max={280}
                  step={20}
                  value={flakeCount}
                  onChange={(e) => setFlakeCount(Number(e.target.value))}
                  className="w-full accent-accent"
                />
              </label>
            </div>

            <p className="font-body text-body-md text-dark-tertiary" role="status">
              {statusText}
            </p>
          </aside>
        </section>
      </main>
    </div>
  );
};
