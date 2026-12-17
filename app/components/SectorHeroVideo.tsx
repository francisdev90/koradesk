'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpLeft } from 'lucide-react';

const clips = {
  estate: { src: 'https://videos.pexels.com/video-files/7317782/7317782-hd_1920_1080_25fps.mp4', poster: '/videos/posters/7317782.jpg', position: 'center 48%' },
  church: { src: 'https://videos.pexels.com/video-files/33743585/14326165_2726_1440_30fps.mp4', poster: '/videos/posters/33743585.jpg', position: 'center 44%' },
  hotel: { src: 'https://videos.pexels.com/video-files/7820472/7820472-hd_1920_1080_25fps.mp4', poster: '/videos/posters/7820472.jpg', position: 'center 45%' },
  restaurant: { src: 'https://videos.pexels.com/video-files/3768941/3768941-hd_1920_1080_25fps.mp4', poster: '/videos/posters/3768941.jpg', position: 'center 50%' },
  pharmacy: { src: 'https://videos.pexels.com/video-files/5998400/5998400-hd_1920_1080_30fps.mp4', poster: '/videos/posters/5998400.jpg', position: 'center 48%' },
  schools: { src: 'https://videos.pexels.com/video-files/5427884/5427884-hd_1920_1080_25fps.mp4', poster: '/videos/posters/5427884.jpg', position: 'center 45%' },
  security: { src: 'https://videos.pexels.com/video-files/36601729/15518289_1080_1920_60fps.mp4', poster: '/videos/posters/36601729.jpg', position: 'center 40%' },
  business: { src: 'https://videos.pexels.com/video-files/8123967/8123967-hd_1920_1080_30fps.mp4', poster: '/videos/posters/8123967.jpg', position: 'center 45%' },
} as const;

type SectorVideoKind = keyof typeof clips;

export default function SectorHeroVideo({ kind, category, title, intro, plansHref = '#plans', comingSoon = false }: {
  kind: SectorVideoKind; category: string; title: string; intro: string; plansHref?: string; comingSoon?: boolean;
}) {
  const clip = clips[kind];
  const [allowMotion, setAllowMotion] = useState(false);

  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setAllowMotion(!window.matchMedia('(prefers-reduced-motion: reduce)').matches && !connection?.saveData);
  }, []);

  return (
    <section className="sector-video-hero" style={{ '--sector-video-position': clip.position } as CSSProperties}>
      <video className="sector-video-background" autoPlay={allowMotion} muted loop playsInline preload={allowMotion ? 'auto' : 'none'} poster={clip.poster} aria-hidden="true">
        <source src={clip.src} type="video/mp4" />
      </video>
      <div className="sector-video-shade" aria-hidden="true" />
      <div className="sector-video-content">
        <Link href="/#sectors" className="sector-video-back"><ArrowUpLeft aria-hidden="true" /> All workspaces</Link>
        <span className="sector-video-eyebrow">Invlyra for {category}</span>
        {comingSoon && <span className="mt-5 inline-flex w-fit rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-white/80">In progress · Coming soon</span>}
        <h1>{title}</h1>
        <p>{intro}</p>
        <div className="sector-video-actions">
          {comingSoon ? <Link href="/sign-up" className="sector-video-primary">Estate is available now <ArrowRight aria-hidden="true" /></Link> : <Link href="/sign-up" className="sector-video-primary">Start free <ArrowRight aria-hidden="true" /></Link>}
          <Link href={plansHref} className="sector-video-secondary">{comingSoon ? 'See sector plans' : 'Compare plans'}</Link>
        </div>
      </div>
    </section>
  );
}
