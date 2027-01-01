export type Category = 'Rings' | 'Necklaces' | 'Earrings' | 'Bracelets';

export type Metal = '18k Gold' | 'Rose Gold' | 'Sterling Silver' | 'Platinum';

export type SignatureGroup = 'Best Sellers' | 'New Arrivals' | 'Minimalist Essentials';

export type CollectionSlug =
  | 'solstice-gold'
  | 'atelier-essentials'
  | 'celestial-pave'
  | 'heirloom-platinum';

export interface ProductImageFrame {
  src: string;
  alt: string;
  objectPosition?: string;
  scale?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: Category;
  metal: Metal;
  availableMetals: Metal[];
  price: number;
  inStock: boolean;
  stockNote?: string;
  tag?: 'Best Seller' | 'New Arrival' | 'Limited Run';
  signatureGroups: SignatureGroup[];
  collections: CollectionSlug[];
  isNew?: boolean;
  featuredRank: number;
  sizes: string[];
  sizeLabel: string;
  primaryImage: ProductImageFrame;
  secondaryImage: ProductImageFrame;
  gallery: ProductImageFrame[];
  shortDescription: string;
  description: string;
  specs: {
    material: string;
    stone?: string;
    dimensions: string;
    weight: string;
    origin: string;
  };
}

export interface Collection {
  slug: CollectionSlug;
  title: string;
  subtitle: string;
  description: string;
  pieceCount: number;
  image: ProductImageFrame;
  defaultMetal?: Metal;
}

export interface CartItem {
  key: string; // productId::metal::size
  productId: string;
  metal: Metal;
  size: string;
  quantity: number;
}

export interface ToastMessage {
  id: string;
  message: string;
  detail?: string;
}

export interface OrderReceipt {
  orderNumber: string;
  placedAt: string;
  customerName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  items: Array<{
    name: string;
    metal: Metal;
    size: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
}
