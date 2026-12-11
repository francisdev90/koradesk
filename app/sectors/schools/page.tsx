import SectorLandingPage from '../../components/SectorLandingPage';
import { BookOpen, CalendarCheck, GraduationCap, Users } from 'lucide-react';

export default function SchoolsSectorPage() {
  return (
    <SectorLandingPage
      sector={{
        kind: 'schools',
        category: 'schools and academies',
        title: 'Make school records easier to follow.',
        intro: 'Organize learner and guardian details, class lists, attendance, and term-fee records so staff spend less time searching and re-entering information.',
        benefitHeading: 'Less paper chasing for staff and families.',
        benefitIntro: 'KoraDesk gives school teams a shared place to keep routine records current and easier to follow from term to term.',
        features: [
          { icon: GraduationCap, title: 'Find learner details quickly', description: 'Maintain learner profiles, guardian contacts, and class placement in an organized school directory.' },
          { icon: CalendarCheck, title: 'Record attendance each day', description: 'Mark class attendance and review records by learner, class, or date.' },
          { icon: BookOpen, title: 'Follow classes and term records', description: 'Organize class lists and keep term notes and assessment records attached to the right learners.' },
          { icon: Users, title: 'Make parent contact easier', description: 'Store guardian contact details alongside school notices for staff to reference.' },
        ],
        freeAudience: 'For a small school or academy setting up its first shared digital records.',
        freeLimits: [
          'One school account',
          'Up to 50 learners and 2 staff accounts',
          'Learner, guardian, and class directory',
          'Attendance and term-fee status records',
          'Installable school website with a KoraDesk web address',
        ],
        growthLimits: [
          'One campus, up to 500 learners and 10 staff accounts',
          'Class attendance and term-fee reports',
          'Term notes and assessment records',
          'Guardian contact and notice records',
          'Exportable reports and staff permissions',
        ],
        cta: 'Give your school team a clearer start to every term.',
      }}
    />
  );
}
