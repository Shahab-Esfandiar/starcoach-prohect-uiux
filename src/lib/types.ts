export type CategoryId =
  | "pickles-preserves"
  | "lavashak-snacks"
  | "sweets-desserts"
  | "home-meals"
  | "jewelry"
  | "home-decor"
  | "knit-textile"
  | "wood-pottery";

export type CategoryGroup = "food" | "craft";

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  group: CategoryGroup;
  groupLabel: string;
}

export type PreparationStatus = "ready" | "made_to_order";
export type DeliveryMethod = "pickup" | "shipping";
export type ListingStatus = "active" | "sold";
export type SortOption = "newest" | "price_asc" | "price_desc";

export interface SellerContact {
  phone: string;
  whatsapp?: string;
  telegram?: string;
  eitaa?: string;
  instagram?: string;
}

export interface Listing {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  categoryId: CategoryId;
  priceToman: number | null;
  isNegotiable: boolean;
  preparationStatus: PreparationStatus;
  deliveryMethods: DeliveryMethod[];
  city: string;
  neighborhood?: string;
  sellerName: string;
  contact: SellerContact;
  images: string[];
  status: ListingStatus;
  createdAt: string;
}

export interface Comment {
  id: string;
  listingId: string;
  authorId: string;
  authorName: string;
  body: string;
  rating?: 1 | 2 | 3 | 4 | 5;
  createdAt: string;
}

export interface CartItem {
  listingId: string;
  quantity: number;
}

export interface MemberSession {
  id: string;
  phone: string;
  name: string;
}

export interface ListingFilters {
  q: string;
  category: CategoryId | "all";
  city: string;
  preparation: PreparationStatus | "all";
  delivery: DeliveryMethod | "all";
  minPrice: string;
  maxPrice: string;
  negotiableOnly: boolean;
  sort: SortOption;
}

export interface ListingFormInput {
  title: string;
  description: string;
  categoryId: CategoryId | "";
  priceToman: string;
  isNegotiable: boolean;
  preparationStatus: PreparationStatus | "";
  deliveryMethods: DeliveryMethod[];
  city: string;
  neighborhood: string;
  sellerName: string;
  phone: string;
  whatsapp: string;
  telegram: string;
  eitaa: string;
  instagram: string;
  images: string[];
}
