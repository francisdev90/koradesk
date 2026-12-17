'use client';

import { useEffect, useRef } from 'react';

export default function ScrollMotion() {
  const progressRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const navbar = document.querySelector<HTMLElement>('.invlyra-navbar');
    const updateNavbar = () => navbar?.classList.toggle('is-scrolled', window.scrollY > 24);
    updateNavbar();
    window.addEventListener('scroll', updateNavbar, { passive: true });
    const targets = document.querySelectorAll<HTMLElement>([
      'main > section',
      'main > div > section',
      'main article',
      '.home-sector-heading-main',
      '.home-sector-heading-side',
      '.home-sector-panel',
      '.home-story-visual',
      '.hospitality-film-copy',
      '.hospitality-film-frame',
      '.tour-frame',
      '.home-plan-inner > div',
    ].join(','));

    if (!reducedMotion && 'IntersectionObserver' in window) {
      targets.forEach((element, index) => {
        element.classList.add('scroll-reveal');
        element.style.setProperty('--reveal-delay', `${(index % 5) * 65}ms`);
      });
      document.documentElement.classList.add('scroll-motion-ready');

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in-view');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.08, rootMargin: '0px 0px -48px 0px' });
      targets.forEach((element) => observer.observe(element));

      const progress = progressRef.current;
      let frame = 0;
      const updateProgress = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
          const amount = maxScroll > 0 ? window.scrollY / maxScroll : 0;
          progress?.style.setProperty('--scroll-progress', String(Math.min(1, Math.max(0, amount))));
        });
      };
      updateProgress();
      window.addEventListener('scroll', updateProgress, { passive: true });
      window.addEventListener('resize', updateProgress);
      return () => {
        observer.disconnect();
        document.documentElement.classList.remove('scroll-motion-ready');
        window.removeEventListener('scroll', updateProgress);
        window.removeEventListener('resize', updateProgress);
        window.removeEventListener('scroll', updateNavbar);
        cancelAnimationFrame(frame);
      };
    }
    return () => window.removeEventListener('scroll', updateNavbar);
  }, []);

  return <div ref={progressRef} className="page-scroll-progress" aria-hidden="true" />;
}
