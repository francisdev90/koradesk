import type { Sector } from "@/lib/sectors";

export type PublicOrganizationSiteData = {
  organization_id?: string;
  slug: string;
  sector: Sector;
  plan?: string;
  title: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  logo_data_url: string | null;
  pwa_icon_data_url?: string | null;
  updated_at?: number;
  hero_image_data_url: string | null;
  theme_color: string;
  business_address: string;
  location_url: string;
  show_address: number;
  show_email: number;
  show_phone: number;
};
