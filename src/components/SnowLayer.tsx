function pseudoRandom(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const FLAKES = Array.from({ length: 42 }, (_, i) => ({
  i,
  x: pseudoRandom(i) * 100,
  size: 2 + pseudoRandom(i + 1) * 3.5,
  opacity: 0.15 + pseudoRandom(i + 2) * 0.45,
  duration: 10 + pseudoRandom(i + 3) * 14,
  delay: pseudoRandom(i + 4) * 20,
}));

export function SnowLayer() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {FLAKES.map((f) => (
        <span
          key={f.i}
          className="absolute top-0 rounded-full bg-marfil motion-safe:animate-snow"
          style={{
            left: `${f.x}%`,
            width: f.size,
            height: f.size,
            opacity: f.opacity,
            animationDuration: `${f.duration}s`,
            animationDelay: `-${f.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
