'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Building2, BriefcaseBusiness, Church, GraduationCap, Hotel, Pill, ShieldCheck, UtensilsCrossed } from 'lucide-react';

const panels = [
  { title: 'Estate management', short: 'Available now', description: 'Properties, residents, visitors, and everyday operations in one clear workspace.', image: '/images/invlyra-global/property-management.jpg', href: '/sectors/estate', icon: Building2, position: 'center 50%', available: true },
  { title: 'Church', short: 'Community', description: 'Member care, attendance, groups, and ministry activity for your congregation.', image: '/images/invlyra-global/church-community.jpg', href: '/sectors/church', icon: Church, position: 'center 56%', available: false },
  { title: 'Hotel', short: 'Hospitality', description: 'Rooms, reservations, guest stays, and service from check-in to checkout.', image: '/images/invlyra-global/hotel-hospitality.jpg', href: '/sectors/hotel', icon: Hotel, position: 'center 50%', available: false },
  { title: 'Restaurant', short: 'Hospitality', description: 'Menus, orders, ingredient stock, and daily service for your team.', image: '/images/invlyra-global/restaurant-service.jpg', href: '/sectors/restaurant', icon: UtensilsCrossed, position: 'center 48%', available: false },
  { title: 'Pharmacy', short: 'Healthcare', description: 'Medicine stock, expiry dates, dispensing, and patient records.', image: '/images/invlyra-global/pharmacy-care.jpg', href: '/sectors/pharmacy', icon: Pill, position: 'center 50%', available: false },
  { title: 'Schools & academies', short: 'Education', description: 'Learners, attendance, classes, and school operations in one place.', image: '/images/invlyra-global/education.jpg', href: '/sectors/schools', icon: GraduationCap, position: 'center 50%', available: false },
  { title: 'Security & fleet', short: 'Operations', description: 'Staff, sites, shifts, incidents, and fleet records for your operation.', image: '/images/invlyra-global/security-operations.jpg', href: '/sectors/security', icon: ShieldCheck, position: 'center 48%', available: false },
  { title: 'General business', short: 'Business', description: 'Customers, products, sales, and daily work for growing organizations.', image: '/images/invlyra-global/business-team.jpg', href: '/sectors/business', icon: BriefcaseBusiness, position: 'center 52%', available: false },
];

export default function HeroShowcase() {
  const [activePanel, setActivePanel] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const panelTrackRef = useRef<HTMLDivElement>(null);
  const activePanelRef = useRef(0);
  const pauseAutoRef = useRef(false);
  const interactionTimeoutRef = useRef<number | null>(null);
  const active = panels[activePanel];
  const ActiveIcon = active.icon;

  const pauseForInteraction = () => {
    pauseAutoRef.current = true;
    if (interactionTimeoutRef.current !== null) window.clearTimeout(interactionTimeoutRef.current);
    interactionTimeoutRef.current = window.setTimeout(() => {
      pauseAutoRef.current = false;
      interactionTimeoutRef.current = null;
    }, 5200);
  };

  const choosePanel = (index: number) => {
    activePanelRef.current = index;
    setActivePanel(index);
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIsAutoPlaying(false);
      return;
    }
    if (!isAutoPlaying) return;

    const timer = window.setInterval(() => {
      if (pauseAutoRef.current) return;
      const next = (activePanelRef.current + 1) % panels.length;
      activePanelRef.current = next;
      setActivePanel(next);

      if (window.matchMedia('(max-width: 700px)').matches && panelTrackRef.current) {
        const panel = panelTrackRef.current.children[next] as HTMLElement | undefined;
        if (panel) {
          const left = panel.offsetLeft - (panelTrackRef.current.clientWidth - panel.clientWidth) / 2;
          panelTrackRef.current.scrollTo({ left, behavior: 'smooth' });
        }
      }
    }, 5200);

    return () => {
      window.clearInterval(timer);
      if (interactionTimeoutRef.current !== null) {
        window.clearTimeout(interactionTimeoutRef.current);
        interactionTimeoutRef.current = null;
      }
    };
  }, [isAutoPlaying]);

  return (
    <section className="home-sector-hero" aria-label="Explore Invlyra workspaces">
      <div className="home-sector-heading">
        <div className="home-sector-heading-main">
          <span className="home-sector-eyebrow"><span /> One platform, made for your kind of work</span>
          <h1>One workspace.<br /><em>Made for your organization.</em></h1>
        </div>
        <div className="home-sector-heading-side">
          <p>Choose a sector to see the tools, workflows, and plans shaped for your team.</p>
          <span>Estate is open · 7 sectors in progress</span>
        </div>
      </div>

      <div
        ref={panelTrackRef}
        className="home-sector-panels"
        aria-label="Choose a sector"
        onPointerDown={(event) => {
          if (event.pointerType === 'touch') pauseForInteraction();
        }}
        onWheel={pauseForInteraction}
        onScroll={() => {
          if (!window.matchMedia('(max-width: 700px)').matches || !panelTrackRef.current) return;
          const trackCenter = panelTrackRef.current.getBoundingClientRect().left + panelTrackRef.current.clientWidth / 2;
          let nearest = 0;
          let distance = Number.POSITIVE_INFINITY;
          Array.from(panelTrackRef.current.children).forEach((child, index) => {
            const rect = child.getBoundingClientRect();
            const nextDistance = Math.abs(rect.left + rect.width / 2 - trackCenter);
            if (nextDistance < distance) { distance = nextDistance; nearest = index; }
          });
          if (nearest !== activePanelRef.current) choosePanel(nearest);
        }}
      >
        {panels.map((panel, index) => {
          const Icon = panel.icon;
          const isActive = activePanel === index;
          return (
            <Link
              href={panel.href}
              key={panel.href}
              className={`home-sector-panel${isActive ? ' is-active' : ''}`}
              aria-label={`Explore ${panel.title} workspace`}
              onMouseEnter={() => { choosePanel(index); pauseAutoRef.current = true; }}
              onMouseLeave={() => { pauseAutoRef.current = false; }}
              onFocus={() => { choosePanel(index); pauseAutoRef.current = true; }}
              onBlur={() => { pauseAutoRef.current = false; }}
              style={{ '--panel-position': panel.position } as CSSProperties}
            >
              <Image src={panel.image} alt="" fill fetchPriority={index === 0 ? 'high' : 'auto'} loading="eager" sizes="(max-width: 700px) 86vw, (max-width: 1200px) 20vw, 14vw" className="home-sector-image" />
              <span className="home-sector-shade" aria-hidden="true" />
              <span className="home-sector-rail" aria-hidden="true"><span>{String(index + 1).padStart(2, '0')}</span><b>{panel.title}</b></span>
              <span className="home-sector-copy">
                <span className="home-sector-copy-top"><span>{String(index + 1).padStart(2, '0')}</span><Icon aria-hidden="true" /></span>
              <span className="home-sector-kicker">{panel.short}{panel.available ? '' : ' · In progress'}</span>
                <span className="home-sector-title">{panel.title}</span>
                <span className="home-sector-description">{panel.description}</span>
                <span className="home-sector-link">{panel.available ? 'Explore workspace' : 'Coming soon · Preview'} <ArrowUpRight aria-hidden="true" /></span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="home-sector-bottom">
        <div className="home-sector-current"><ActiveIcon aria-hidden="true" /><span>{active.title}</span><span className="home-sector-current-count">{String(activePanel + 1).padStart(2, '0')} / 08</span></div>
      </div>
    </section>
  );
}
