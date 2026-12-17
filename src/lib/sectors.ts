export const sectors = ["estate", "church", "hotel", "restaurant", "pharmacy", "schools", "security", "business"] as const;
export type Sector = (typeof sectors)[number];
export const activeSectors = ["estate"] as const satisfies readonly Sector[];
export type ActiveSector = (typeof activeSectors)[number];

export const sectorLabels: Record<Sector, string> = {
  estate: "Estate & Facility",
  church: "Church",
  hotel: "Hotel",
  restaurant: "Restaurant",
  pharmacy: "Pharmacy & Clinic",
  security: "Security & Fleet",
  schools: "Schools & Academies",
  business: "General Business",
};
