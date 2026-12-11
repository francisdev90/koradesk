'use client';

import { useEffect, useState } from 'react';

export type HeroSlide = { src: string; alt: string };

export default function AutoImageSlider({ slides, className = '', label = 'Featured photographs' }: { slides: HeroSlide[]; className?: string; label?: string }) {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setActiveSlide((index) => (index + 1) % slides.length), 5600);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className={`auto-image-slider ${className}`} aria-roledescription="carousel" aria-label={label}>
      <div className="auto-image-slider-track" style={{ transform: `translateX(-${activeSlide * 100}%)` }}>
        {slides.map((slide, index) => (
          <div className="auto-image-slider-slide" key={slide.src} aria-hidden={index !== activeSlide}>
            <img src={slide.src} alt={slide.alt} />
          </div>
        ))}
      </div>
      {slides.length > 1 && (
        <div className="auto-image-slider-dots" aria-label="Choose a photograph">
          {slides.map((slide, index) => (
            <button key={slide.src} type="button" aria-label={`Show photograph ${index + 1}`} aria-pressed={activeSlide === index} onClick={() => setActiveSlide(index)} />
          ))}
        </div>
      )}
    </div>
  );
}
