export type FootwearCategory = 'All' | 'Sneakers' | 'Formal' | 'Running' | 'Loafers & Boots';

export type PriceRangeFilter = 'All' | 'under-4500' | '4500-7000' | 'above-7000';

export type AppView = 'home' | 'product' | 'checkout' | 'tracking' | 'admin';

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: Exclude<FootwearCategory, 'All'>;
  price: number;
  rating: number;
  reviewCount: number;
  sizes: number[];
  stock: string;
  img: string;
  desc: string;
  upperMaterial: string;
  soleConstruction: string;
  lining: string;
  craftOrigin: string;
  careNote: string;
}

export interface BagItem {
  id: number;
  name: string;
  brand: string;
  price: number;
  size: number;
  qty: number;
  img: string;
}

export interface CategoryShowcase {
  id: Exclude<FootwearCategory, 'All'>;
  title: string;
  subtitle: string;
  img: string;
  alt: string;
}

export type PaymentMethod = 'upi' | 'cod';

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export type PaymentStatus = 'Paid' | 'Pending';

export interface OrderRecord {
  orderId: string;
  invoiceNumber: string;
  placedAt: string;
  estimatedDelivery: string;
  items: BagItem[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentRef: string;
  payeeUpiId?: string;
  address: ShippingAddress;
  stageIndex: number; // 0: Confirmed, 1: Inspection, 2: Dispatched, 3: Out for Delivery
}
