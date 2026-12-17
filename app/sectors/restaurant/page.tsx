import SectorLandingPage from '../../components/SectorLandingPage';
import { ClipboardList, CookingPot, PackageCheck, ReceiptText } from 'lucide-react';

export default function RestaurantSectorPage() {
  return (
    <SectorLandingPage sector={{
      kind: 'restaurant',
      category: 'restaurants and food businesses',
      title: 'Bring the front and back of house together.',
      intro: 'Keep menu items, orders, ingredient stock, and daily sales organized for the people running service.',
      benefitHeading: 'Know what is moving before the day gets busy.',
      benefitIntro: 'Give your restaurant team a shared view of the basics, from what you serve to what is running low.',
      features: [
        { icon: CookingPot, title: 'Keep the menu current', description: 'Organize menu items, descriptions, and prices so staff have a clear reference.' },
        { icon: ClipboardList, title: 'Follow orders and service', description: 'Record order progress and shift handovers so work does not disappear between teams.' },
        { icon: PackageCheck, title: 'Watch ingredients and stock', description: 'Track key ingredients, incoming stock, and items that need attention.' },
        { icon: ReceiptText, title: 'Review daily sales', description: 'Keep a clear daily sales and expense record that is easier to reconcile.' },
      ],
      freeAudience: 'For a small restaurant organizing its menu, stock, and daily service records.',
      freeLimits: ['Menu item and price list', 'Daily order and sales records', 'Starter ingredient and stock register', 'Shift notes and handovers'],
      growthLimits: ['More menu, stock, and transaction records', 'Recipe and ingredient usage tracking', 'Multiple outlets and staff roles', 'Waste, food cost, and sales reports'],
      cta: 'Make every shift easier to hand over.',
    }} />
  );
}
