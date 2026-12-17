import Image from 'next/image';
type HeroKind = 'about' | 'contact' | 'pricing' | 'estate' | 'church' | 'hotel' | 'restaurant' | 'pharmacy' | 'security' | 'schools' | 'business';

const HERO_VISUALS: Record<HeroKind, { image: string; detail: string; label: string; photoTag?: string; companion: string; companionOverline: string }> = {
  about: { image: '/images/invlyra-global/about-company.jpg', detail: 'Better tools for everyday work', label: 'Built for teams everywhere', companion: 'Our purpose', companionOverline: 'INVLYRA' },
  contact: { image: '/images/invlyra-global/support-team.jpg', detail: 'Support for your team', label: 'People-first help', companion: 'Support team', companionOverline: 'HERE TO HELP' },
  pricing: { image: '/images/invlyra-global/pricing-team.jpg', detail: 'Start with the tools you need', label: 'Plans that grow with you', companion: 'Plan options', companionOverline: 'CHOOSE A PLAN' },
  estate: { image: '/images/invlyra-global/property-management.jpg', detail: 'Resident care, repairs and records', label: 'Estate management', photoTag: 'Community records', companion: 'Resident register', companionOverline: 'ESTATE OFFICE' },
  church: { image: '/images/invlyra-global/church-community.jpg', detail: 'People, services and community', label: 'Church operations', photoTag: 'Congregation care', companion: 'Member directory', companionOverline: 'CHURCH OFFICE' },
  hotel: { image: '/images/invlyra-global/hotel-hospitality.jpg', detail: 'Rooms, guests and service', label: 'Hotel operations', photoTag: 'Guest experience', companion: 'Room status', companionOverline: 'FRONT DESK' },
  restaurant: { image: '/images/invlyra-global/restaurant-service.jpg', detail: 'Menus, orders and daily service', label: 'Restaurant operations', photoTag: 'Service in motion', companion: 'Daily orders', companionOverline: 'RESTAURANT' },
  pharmacy: { image: '/images/invlyra-global/pharmacy-care.jpg', detail: 'Medicine stock and counter sales', label: 'Pharmacy management', photoTag: 'Dispensary records', companion: 'Medicine register', companionOverline: 'PHARMACY DESK' },
  security: { image: '/images/invlyra-global/security-operations.jpg', detail: 'People, posts and patrols', label: 'Guard management', photoTag: 'Duty coverage', companion: 'Guard shifts', companionOverline: 'SITE ROSTER' },
  schools: { image: '/images/invlyra-global/education.jpg', detail: 'Student records made clearer', label: 'School management', photoTag: 'Learner records', companion: 'Class register', companionOverline: 'SCHOOL OFFICE' },
  business: { image: '/images/invlyra-global/business-team.jpg', detail: 'Customers, stock and sales', label: 'Business management', photoTag: 'Team operations', companion: 'Daily activity', companionOverline: 'BUSINESS WORKSPACE' },
};

export default function HeroMotionPanel({ kind }: { kind: HeroKind }) {
  const visual = HERO_VISUALS[kind];

  return (
    <div className={`hero-motion-panel hero-motion-${kind}`}>
      <div className="hero-motion-orbit" />
      <div className="hero-motion-photo">
        <>
          <img src={visual.image} alt="" />
          <div className="hero-motion-photo-shade" />
          <div className="hero-motion-caption">
            <span className="hero-motion-live"><i /> Live operations</span>
            <p>{visual.detail}</p>
          </div>
        </>
      </div>
      <div className="hero-motion-companion"><span>{visual.companionOverline}</span><strong>{visual.companion}</strong><i><b /><b /><b /><b /><b /><b /></i></div>
      <div className="hero-motion-label"><Image src="/icons/invlyra-mark.svg" alt="" width={32} height={32} className="hero-motion-label-icon rounded-lg" /><span>{visual.label}</span></div>
      <div className="hero-motion-spark hero-motion-spark-one" />
      <div className="hero-motion-spark hero-motion-spark-two" />
    </div>
  );
}
