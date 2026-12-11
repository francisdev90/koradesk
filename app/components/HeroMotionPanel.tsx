import AutoImageSlider, { type HeroSlide } from './AutoImageSlider';
type HeroKind = 'about' | 'contact' | 'pricing' | 'estate' | 'pharmacy' | 'security' | 'schools' | 'business';

const HERO_VISUALS: Record<HeroKind, { image: string | null; slides?: HeroSlide[]; detail: string; label: string; photoTag?: string; companion: string; companionOverline: string }> = {
  about: { image: '/images/hero-about.webp', detail: 'Better tools for everyday work', label: 'Built for African teams', companion: 'Our purpose', companionOverline: 'KORADESK' },
  contact: { image: '/images/hero-contact.webp', detail: 'Support for your team', label: 'People-first help', companion: 'Support team', companionOverline: 'HERE TO HELP' },
  pricing: { image: '/images/hero-pricing.webp', detail: 'Start with the tools you need', label: 'Plans that grow with you', companion: 'Plan options', companionOverline: 'CHOOSE A PLAN' },
  estate: { image: '/images/hero-estate.webp', detail: 'Resident care, repairs and records', label: 'Estate management', photoTag: 'Community records', companion: 'Resident register', companionOverline: 'ESTATE OFFICE' },
  pharmacy: { image: '/images/hero-pharmacy.webp', detail: 'Medicine stock and counter sales', label: 'Pharmacy management', photoTag: 'Dispensary records', companion: 'Medicine register', companionOverline: 'PHARMACY DESK' },
  security: { image: null, slides: [
    { src: '/images/hero-security-slide-1.jpg', alt: 'Two security staff monitoring a gated entrance' },
    { src: '/images/hero-security-slide-2.jpg', alt: 'Security staff managing entry at a Nigerian construction site' },
  ], detail: 'People, posts and patrols', label: 'Guard management', photoTag: 'Duty coverage', companion: 'Guard shifts', companionOverline: 'SITE ROSTER' },
  schools: { image: '/images/hero-schools.webp', detail: 'Student records made clearer', label: 'School management', photoTag: 'Learner records', companion: 'Class register', companionOverline: 'SCHOOL OFFICE' },
  business: { image: null, slides: [
    { src: '/images/hero-business-slide-1.jpg', alt: 'A young shopkeeper at a grocery stall in Abuja' },
    { src: '/images/hero-business-slide-2.jpg', alt: 'A vendor serving customers at a Lagos market' },
  ], detail: 'Customers, stock and sales', label: 'Retail management', photoTag: 'Local enterprise', companion: 'Daily sales', companionOverline: 'SALES COUNTER' },
};

export default function HeroMotionPanel({ kind }: { kind: HeroKind }) {
  const visual = HERO_VISUALS[kind];

  return (
    <div className={`hero-motion-panel hero-motion-${kind}`}>
      <div className="hero-motion-orbit" />
      <div className={`hero-motion-photo${visual.slides ? ' hero-motion-photo-carousel' : ''}`}>
        {visual.image ? (
          <>
            <img src={visual.image} alt="" />
            <div className="hero-motion-photo-shade" />
            <div className="hero-motion-caption">
              <span className="hero-motion-live"><i /> Live operations</span>
              <p>{visual.detail}</p>
            </div>
          </>
        ) : visual.slides ? (
          <>
            <AutoImageSlider slides={visual.slides} className={`hero-motion-slider-${kind}`} label={`${visual.label} photographs`} />
            <div className="hero-motion-photo-shade" />
            <div className="hero-motion-caption"><span className="hero-motion-live"><i /> {visual.photoTag ?? visual.label}</span><p>{visual.detail}</p></div>
          </>
        ) : null}
      </div>
      <div className="hero-motion-companion"><span>{visual.companionOverline}</span><strong>{visual.companion}</strong><i><b /><b /><b /><b /><b /><b /></i></div>
      <div className="hero-motion-label"><span className="hero-motion-label-icon">KD</span><span>{visual.label}</span></div>
      <div className="hero-motion-spark hero-motion-spark-one" />
      <div className="hero-motion-spark hero-motion-spark-two" />
    </div>
  );
}
