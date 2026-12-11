import SectorLandingPage from '../../components/SectorLandingPage';
import { ClipboardList, ShieldCheck, Truck, Users } from 'lucide-react';

export default function SecuritySectorPage() {
  return (
    <SectorLandingPage
      sector={{
        kind: 'security',
        category: 'security teams and fleets',
        title: 'Know who is on duty and what needs follow-up.',
        intro: 'Keep guard rosters, shift records, incident reports, and vehicle costs together so supervisors can stay on top of daily operations.',
        benefitHeading: 'Turn scattered shift notes into a clear operating record.',
        benefitIntro: 'Give supervisors a simple way to organize people, shifts, incidents, and vehicles across the sites they manage.',
        features: [
          { icon: Users, title: 'Organize guards and shift rosters', description: 'Keep personnel details, duty assignments, and shift records in one place for supervisors.' },
          { icon: ShieldCheck, title: 'Record incidents and follow-up', description: 'Log what happened, when it happened, and which supervisor is responsible for the next step.' },
          { icon: Truck, title: 'Keep fleet records current', description: 'Track assigned vehicles, fuel notes, maintenance work, and operating expenses.' },
          { icon: ClipboardList, title: 'Review shifts across sites', description: 'Bring each site’s shift and incident records together for a clearer handover and management review.' },
        ],
        freeAudience: 'For a small security team organizing its first duty and incident records.',
        freeLimits: [
          'One active security site',
          'Up to 10 guard records and 2 supervisor accounts',
          'Duty roster and shift log',
          'Incident and vehicle records',
          'Installable company website with a KoraDesk web address',
        ],
        growthLimits: [
          'Up to 5 sites, 100 guard records, and 10 supervisor accounts',
          'Shift assignments and attendance records',
          'Incident follow-up and exportable reports',
          'Vehicle, fuel, and maintenance records',
          'Staff permissions across sites',
        ],
        cta: 'Make each shift easier to hand over and review.',
      }}
    />
  );
}
