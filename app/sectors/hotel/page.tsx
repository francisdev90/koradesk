import SectorLandingPage from '../../components/SectorLandingPage';
import { BedDouble, CalendarCheck, ClipboardCheck, ConciergeBell } from 'lucide-react';

export default function HotelSectorPage() {
  return (
    <SectorLandingPage sector={{
      kind: 'hotel',
      category: 'hotels and guest houses',
      title: 'Give every stay a smoother rhythm.',
      intro: 'Bring room readiness, reservations, guest details, and service requests into a clear daily view for your hospitality team.',
      benefitHeading: 'A better view from booking to checkout.',
      benefitIntro: 'Help front desk and housekeeping teams stay aligned as rooms turn over and guest needs change.',
      features: [
        { icon: BedDouble, title: 'See room status at a glance', description: 'Track which rooms are ready, occupied, reserved, or being prepared.' },
        { icon: CalendarCheck, title: 'Keep reservations in order', description: 'Organize stay dates, room assignments, and booking notes in one calendar.' },
        { icon: ConciergeBell, title: 'Keep guest requests moving', description: 'Log service requests and route them to the right team for follow-up.' },
        { icon: ClipboardCheck, title: 'Coordinate housekeeping', description: 'Track cleaning and inspection status so the next room handoff is clear.' },
      ],
      freeAudience: 'For a small hotel or guest house bringing its room and guest records together.',
      freeLimits: ['Room register and current room status', 'Reservation calendar and guest details', 'Check-in and checkout tracking', 'Housekeeping checklist and service requests'],
      growthLimits: ['More rooms, reservations, and team accounts', 'Multi-property room operations', 'Guest request and housekeeping history', 'Occupancy summaries, exports, and staff roles'],
      cta: 'Keep your team in sync through every guest stay.',
    }} />
  );
}
