import { useRef, useState } from 'react';

export interface AdvantageSlide {
  title: string;
}

// Port of JS/BE_Advantages.js: translateX slider with prev/next buttons,
// indicator dots and touch swipe (50px threshold), looping in both directions.
export default function AdvantagesSlider({ slides }: { slides: AdvantageSlide[] }) {
  const [current, setCurrent] = useState(0);
  const startX = useRef<number | null>(null);
  const total = slides.length;

  const showSlide = (index: number) => {
    setCurrent(((index % total) + total) % total);
  };

  return (
    <>
      <div className="slider-container w-full max-w-6xl mx-auto rounded-2xl shadow-xl overflow-hidden group">
        <div
          id="slides"
          className="slides"
          style={{ transform: `translateX(${-current * 100}%)` }}
          onTouchStart={e => { startX.current = e.changedTouches[0].clientX; }}
          onTouchEnd={e => {
            if (startX.current == null) return;
            const endX = e.changedTouches[0].clientX;
            const deltaX = endX - startX.current;
            if (deltaX > 50) {
              showSlide(current - 1);
            } else if (deltaX < -50) {
              showSlide(current + 1);
            }
            startX.current = null;
          }}
        >
          {slides.map((slide, i) => (
            <div key={i} className="slide bg-white rounded-xl">
              <div className="slide-content">
                <h3 className="text-2xl font-bold mb-4">{slide.title}</h3>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <button
          id="left-button"
          className="nav-button left-button"
          onClick={() => showSlide(current - 1)}
          aria-label="Previous slide"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <button
          id="right-button"
          className="nav-button right-button"
          onClick={() => showSlide(current + 1)}
          aria-label="Next slide"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Dots Container */}
      <div id="dots-container" className="dots-container">
        {slides.map((_, i) => (
          <div
            key={i}
            className={`dot${i === current ? ' active' : ''}`}
            onClick={() => showSlide(i)}
          />
        ))}
      </div>
    </>
  );
}
