import SectorLandingPage from '../../components/SectorLandingPage';
import { CalendarDays, HeartHandshake, UsersRound, UserCheck } from 'lucide-react';

export default function ChurchSectorPage() {
  return (
    <SectorLandingPage sector={{
      kind: 'church',
      category: 'churches and ministries',
      title: 'Make room for people, not paperwork.',
      intro: 'Keep member care, attendance, groups, events, and ministry activity together in a private workspace for your congregation.',
      benefitHeading: 'Stay connected to the life of your church.',
      benefitIntro: 'Give church teams a clearer way to care for members, coordinate volunteers, and keep services and events in view.',
      features: [
        { icon: UsersRound, title: 'Know your congregation', description: 'Keep member and household contact records organized for the people entrusted to your care.' },
        { icon: UserCheck, title: 'Follow attendance and groups', description: 'Record service attendance and keep ministry, class, or small-group lists together.' },
        { icon: CalendarDays, title: 'Coordinate services and events', description: 'Keep calendars, event details, and volunteer assignments easy for the team to follow.' },
        { icon: HeartHandshake, title: 'Support consistent member care', description: 'Track follow-ups and pastoral care notes with access limited to authorized church staff.' },
      ],
      freeAudience: 'For a congregation starting with its first shared member and ministry records.',
      freeLimits: ['Member and household directory', 'Service attendance records', 'Ministry groups and event calendar', 'Starter volunteer and follow-up lists'],
      growthLimits: ['More members, groups, and staff accounts', 'Multiple campuses and ministry teams', 'Volunteer coordination and care follow-ups', 'Reports, exports, and access roles'],
      cta: 'Spend less time searching and more time serving your community.',
    }} />
  );
}
