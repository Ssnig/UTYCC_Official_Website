import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface HeroSlide {
  src: string;
  alt?: string;
}

// Same behavior as JS/hero-carousel.js: auto-advance 5s, dots, pause on hover, swipe.
// Optional `children` renders as overlay content above the slides (z-10).
export default function HeroCarousel({ slides, children, className = '' }: { slides: HeroSlide[]; children?: ReactNode; className?: string }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const id = setInterval(() => setCurrent(c => (c + 1) % slides.length), 5000);
    return () => clearInterval(id);
  }, [paused, slides.length]);

  const go = (i: number) => setCurrent((i + slides.length) % slides.length);

  return (
    <div
      className={`hero-container relative h-[80vh] overflow-hidden ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={e => { touchStart.current = e.changedTouches[0].screenX; setPaused(true); }}
      onTouchEnd={e => {
        if (touchStart.current == null) return;
        const dx = e.changedTouches[0].screenX - touchStart.current;
        if (dx < -50) go(current + 1);
        if (dx > 50) go(current - 1);
        touchStart.current = null;
        setPaused(false);
      }}
    >
      <div className="hero-slideshow absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={s.src + i}
            className={`hero-slide absolute inset-0 bg-cover bg-center transition-opacity duration-[1.5s] ${i === current ? 'active opacity-100' : 'opacity-0'}`}
            style={{ backgroundImage: `url(${s.src})` }}
          />
        ))}
      </div>
      {children}
      <div className="hero-dots absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            className={`hero-dot w-3 h-3 rounded-full transition ${i === current ? 'active bg-white' : 'bg-white/50'}`}
            aria-label={`Slide ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
