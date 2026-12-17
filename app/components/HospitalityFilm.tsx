'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Hotel } from 'lucide-react';

const videoSource = 'https://videos.pexels.com/video-files/41340581/17722357_2160_3840_60fps.mp4';

export default function HospitalityFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;

    const start = () => {
      if (!video.src) {
        video.src = videoSource;
        video.load();
      }
      void video.play().catch(() => undefined);
    };
    const stop = () => video.pause();
    if (!('IntersectionObserver' in window)) {
      start();
      return stop;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    }, { threshold: 0.25 });
    observer.observe(video);
    return () => { observer.disconnect(); stop(); };
  }, []);

  return (
    <section className="hospitality-film" aria-labelledby="hospitality-film-title">
      <div className="hospitality-film-inner">
        <div className="hospitality-film-copy">
          <span className="hospitality-film-kicker"><Hotel aria-hidden="true" /> Hospitality, in motion</span>
          <h2 id="hospitality-film-title">Every detail moves the guest experience forward.</h2>
          <p>Bring rooms, reservations, service, menus, and daily operations into a calmer rhythm for your team.</p>
          <div className="hospitality-film-links">
            <Link href="/sectors/hotel">Explore hotel operations <ArrowUpRight aria-hidden="true" /></Link>
            <Link href="/sectors/restaurant">Explore restaurant operations <ArrowUpRight aria-hidden="true" /></Link>
          </div>
        </div>
        <div className="hospitality-film-frame">
          <video ref={videoRef} muted loop playsInline preload="none" aria-hidden="true" />
          <span className="hospitality-film-caption">Good service is a series of thoughtful handoffs.</span>
        </div>
      </div>
    </section>
  );
}
