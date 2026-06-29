export interface DigitalProduct {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price: number;
  originalPrice?: number;
  category: string;
  categoryId?: number;
  format: string[];
  tags?: string[];
  thumbnail: string;
  images?: string[];
  rating?: number;
  salesCount?: number;
  author?: {
    name: string;
    avatar?: string;
  };
  releaseDate?: string;
  fileSize: string;
  features: string[];
  featured?: boolean;
  trending?: boolean;
  license?: LicenseTier;
  stockType?: 'unlimited' | 'limited';
  stockQuantity?: number;
}

export type LicenseTier = "personal" | "commercial" | "extended";

export interface CartItem {
  product: DigitalProduct;
  quantity: number;
  licenseTier: LicenseTier;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  icon: string;
  color?: string;
}

export interface Testimonial {
  id: number;
  name: string;
  handle: string;
  avatarUrl: string;
  quote: string;
  rating: number;
  productName: string;
  featured: boolean;
}

export interface OrderSummary {
  id: string;
  customerEmail: string;
  totalAmount: number;
  createdAt: string;
  status: string;
  productNames: string[];
}

export interface LicenseStat {
  licenseTier: string;
  count: number;
}
