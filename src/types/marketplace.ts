export const OCCASIONS = [
  'Wedding',
  'Formals',
  'Travel',
  'Party',
  'Photoshoot & Content Creation',
  'Fitness & Sports',
] as const;

export type Occasion = (typeof OCCASIONS)[number];

export const FULFILMENT_MODES = ['rent', 'borrow', 'secondhand', 'new'] as const;

export type FulfilmentMode = (typeof FULFILMENT_MODES)[number];

export const CONDITIONS = [
  'Brand New',
  'Like New',
  'Gently Used',
  'Studio Grade',
] as const;

export type ItemCondition = (typeof CONDITIONS)[number];

export type AvailabilityStatus = 'available' | 'paused' | 'booked';

export type RequestStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'cancelled'
  | 'returned'
  | 'completed';

export type ListingSource = 'curated' | 'community';

export type IllustrationKey =
  | 'party'
  | 'travel'
  | 'wedding-saree'
  | 'photoshoot-light'
  | 'blue-blazer'
  | 'white-shirt'
  | 'ties'
  | 'duffle-bag'
  | 'travel-organizers'
  | 'beach-wear'
  | 'winter-wear'
  | 'boots'
  | 'heels'
  | 'black-sling'
  | 'birthday-decor'
  | 'bride-decor'
  | 'disposable-camera'
  | 'selfie-stand'
  | 'studio-lighting';

export interface OccasionGuide {
  id: Occasion;
  subtitle: string;
  editorialNote: string;
  typicalDuration: string;
  avgSavingsPercent: number;
  essentials: string[];
}

export interface MarketplaceItem {
  id: string;
  source: ListingSource;
  ownerId: string;
  ownerName: string;
  ownerCity: string;
  title: string;
  occasion: Occasion;
  description: string;
  imageUrl: string;
  illustrationKey?: IllustrationKey;
  modes: FulfilmentMode[];
  rentPricePerDay: number;
  borrowDeposit: number;
  secondhandPrice: number;
  newPrice: number;
  retailPrice: number;
  condition: ItemCondition;
  availabilityStatus: AvailabilityStatus;
  createdAt?: string;
  createdAtMs?: number;
}

export interface MarketplaceRequestRecord {
  id: string;
  listingId: string;
  listingSource: ListingSource;
  listingTitle: string;
  occasion: Occasion;
  ownerId: string;
  ownerName: string;
  requesterId: string;
  requesterName: string;
  mode: FulfilmentMode;
  startDate: string;
  endDate: string;
  durationDays: number;
  totalAmount: number;
  depositAmount: number;
  note: string;
  status: RequestStatus;
  createdAtMs: number;
}

export interface PricingEstimate {
  mode: FulfilmentMode;
  durationDays: number;
  baseCharge: number;
  serviceFee: number;
  depositAmount: number;
  totalPayableNow: number;
  savingsVsRetail: number;
  savingsPercent: number;
}

export interface UserPublicProfile {
  uid: string;
  displayName: string;
  city: string;
  photoURL: string;
}

export interface UserPrivateProfile {
  uid: string;
  email: string;
  phone: string;
  neighborhood: string;
}

export const MODE_LABELS: Record<FulfilmentMode, string> = {
  rent: 'Rent',
  borrow: 'Borrow',
  secondhand: 'Buy Second-Hand',
  new: 'Buy New',
};

export const VALIDATION_LIMITS = {
  displayName: { min: 1, max: 80 },
  city: { min: 2, max: 60 },
  title: { min: 3, max: 100 },
  description: { min: 10, max: 1200 },
  imageUrl: { max: 500 },
  note: { max: 400 },
  phone: { max: 24 },
  neighborhood: { max: 100 },
  maxRentPerDay: 500000,
  maxDeposit: 500000,
  maxPurchasePrice: 2000000,
  maxDays: 90,
} as const;
