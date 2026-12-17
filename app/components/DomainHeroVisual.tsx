'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, Globe2, Search } from 'lucide-react';
import AutoImageSlider from './AutoImageSlider';

const slides = [
  { src: '/images/invlyra-global/domain-website.jpg', alt: 'Colleagues planning work together around a laptop' },
  { src: '/images/invlyra-global/domain-laptop.jpg', alt: 'A support team member speaking with a customer' },
];

export default function DomainHeroVisual() {
  const [domain, setDomain] = useState('');
  const [message, setMessage] = useState('');

  const checkDomain = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!domain.trim()) {
      setMessage('Enter a name to start your domain search.');
      return;
    }
    setMessage('Live availability checks are being connected.');
  };

  return (
    <div className="domain-hero-stage" role="group" aria-label="Domain search example">
      <AutoImageSlider slides={slides} className="domain-hero-slider" label="Teams building their online presence" />
      <div className="domain-image-shade" />
      <div className="domain-photo-tag"><Globe2 className="h-4 w-4" /> Your name on the web</div>
      <form className="domain-floating-search" onSubmit={checkDomain}>
        <label htmlFor="domain-search" className="domain-search-heading">Find a domain that feels like yours</label>
        <div className="domain-search-control">
          <Search className="domain-search-icon h-5 w-5" aria-hidden="true" />
          <input id="domain-search" value={domain} onChange={(event) => setDomain(event.target.value)} placeholder="Type a name or domain" aria-describedby="domain-search-message" />
          <button type="submit">Search <ArrowRight className="h-4 w-4" /></button>
        </div>
        <div className="domain-ending-list"><span>.com</span><span>.site</span><span>.app</span><span>.org</span></div>
        <p id="domain-search-message" className="domain-search-message" aria-live="polite">{message || 'Search your preferred name and compare domain endings.'}</p>
      </form>
    </div>
  );
}

