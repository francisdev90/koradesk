import SectorLandingPage from '../../components/SectorLandingPage';
import { Activity, ClipboardList, Package, ShoppingCart } from 'lucide-react';

export default function PharmacySectorPage() {
  return (
    <SectorLandingPage
      sector={{
        kind: 'pharmacy',
        category: 'pharmacies and clinics',
        title: 'Keep stock in view and waste under control.',
        intro: 'Track medicine stock, batch and expiry details, daily sales, and supplier purchases in a single pharmacy account.',
        benefitHeading: 'Know what is on the shelf and what needs attention.',
        benefitIntro: 'Keep everyday pharmacy records organized so you can spot low stock and approaching expiry dates before they become a costly surprise.',
        features: [
          { icon: Package, title: 'Track stock by batch and expiry', description: 'Record products, quantities, batch numbers, and expiry dates so your team can check stock without searching through notebooks.' },
          { icon: Activity, title: 'Spot items running low', description: 'Keep an up-to-date stock list and see which products need attention or a reorder.' },
          { icon: ShoppingCart, title: 'Record sales and expenses', description: 'Keep daily sales and operating costs together to understand how the pharmacy is doing.' },
          { icon: ClipboardList, title: 'Organize suppliers and purchases', description: 'Save supplier details and purchase records alongside the stock they brought in.' },
        ],
        freeAudience: 'For an independent pharmacy getting its stock records in order.',
        freeLimits: [
          'One pharmacy location',
          'Up to 100 product records and 2 team accounts',
          'Stock, batch, and expiry records',
          'Daily sales and expense log',
          'Installable pharmacy website with a KoraDesk web address',
        ],
        growthLimits: [
          'One location, up to 1,000 product records and 5 team accounts',
          'Low-stock and approaching-expiry views',
          'Supplier and purchase records',
          'Sales, expense, and stock reports',
          'Exportable records and team permissions',
        ],
        cta: 'Spend less time checking shelves and chasing records.',
      }}
    />
  );
}
