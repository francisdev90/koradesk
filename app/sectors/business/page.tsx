import SectorLandingPage from '../../components/SectorLandingPage';
import { BarChart3, ContactRound, FileText, Package } from 'lucide-react';

export default function BusinessSectorPage() {
  return (
    <SectorLandingPage
      sector={{
        kind: 'business',
        category: 'small and growing businesses',
        title: 'Keep stock, sales, and daily work together.',
        intro: 'Bring product records, customer details, sales, and expenses into a straightforward set of tools for your team.',
        benefitHeading: 'See the important details without searching everywhere.',
        benefitIntro: 'Keep the everyday numbers in one place, whether you run a small shop, a service business, or a growing local company.',
        features: [
          { icon: Package, title: 'Know what is in stock', description: 'Record your products and stock changes so you can see what is available before promising it to a customer.' },
          { icon: FileText, title: 'Keep sales and expenses organized', description: 'Record daily sales, costs, and invoices with a simple history your team can refer back to.' },
          { icon: ContactRound, title: 'Keep customer and supplier details', description: 'Store useful contact details alongside sales and purchase records instead of searching through chats.' },
          { icon: BarChart3, title: 'Review how the business is doing', description: 'Use organized records and simple summaries to understand sales, expenses, and stock activity.' },
        ],
        freeAudience: 'For a small business that needs a reliable place to start keeping its records.',
        freeLimits: [
          'One business account',
          'Up to 100 product records and 2 team accounts',
          'Product and stock movement records',
          'Daily sales and expense log',
          'Installable business website with a KoraDesk web address',
        ],
        growthLimits: [
          'One branch, up to 1,000 product records and 5 team accounts',
          'Sales, invoices, and expense reports',
          'Customer and supplier directory',
          'Low-stock views and exportable records',
          'Staff permissions and a growing business website',
        ],
        cta: 'Start with clear records and grow from there.',
      }}
    />
  );
}
