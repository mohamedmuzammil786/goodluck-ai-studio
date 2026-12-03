import heroShowcaseImg from '../assets/images/hero_footwear_showcase_1796226860221.jpg';
import kensingtonDerbyImg from '../assets/images/kensington_leather_derby_1796226860402.jpg';
import mayfairChelseaBootImg from '../assets/images/mayfair_chelsea_boot.svg';
import milanoLoaferImg from '../assets/images/milano_suede_loafer_1796226859517.jpg';
import sandstoneTrainerImg from '../assets/images/sandstone_retro_trainer.svg';
import savileOxfordImg from '../assets/images/savile_cognac_oxford_1796226862732.jpg';
import solisMuleImg from '../assets/images/solis_leather_mule.svg';
import stratosRunnerImg from '../assets/images/stratos_knit_runner_1796226860833.jpg';
import veronaSneakerImg from '../assets/images/verona_court_sneaker_1796226861424.jpg';
import { BagItem, CategoryShowcase, OrderRecord, Product } from '../types/store';

export const HERO_IMAGE_URL = heroShowcaseImg;

export const ABOUT_IMAGE_URL = savileOxfordImg;

export const CATEGORY_SHOWCASES: CategoryShowcase[] = [
  {
    id: 'Sneakers',
    title: 'Sneakers',
    subtitle: 'Court & lifestyle silhouettes',
    img: veronaSneakerImg,
    alt: 'Minimalist Cream Court Sneaker',
  },
  {
    id: 'Formal',
    title: 'Formal Leather',
    subtitle: 'Derbies, Oxfords & tailored pairs',
    img: kensingtonDerbyImg,
    alt: 'Black Leather Derby Dress Shoe',
  },
  {
    id: 'Running',
    title: 'Running',
    subtitle: 'Engineered knit & responsive foam',
    img: stratosRunnerImg,
    alt: 'Onyx Knit Performance Runner',
  },
  {
    id: 'Loafers & Boots',
    title: 'Loafers & Boots',
    subtitle: 'Slip-on suede & Chelsea boots',
    img: milanoLoaferImg,
    alt: 'Espresso Suede Penny Loafer',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 1,
    name: 'Kensington Leather Derby',
    brand: 'Goodluck Heritage',
    category: 'Formal',
    price: 6499,
    rating: 4.9,
    reviewCount: 142,
    sizes: [7, 8, 9, 10, 11],
    stock: 'In Stock',
    img: kensingtonDerbyImg,
    desc: 'Full-grain calfskin derby with breathable leather lining and stacked heel.',
    upperMaterial: '1.8mm Vegetable-Tanned Box Calfskin',
    soleConstruction: 'Blake-stitched leather outsole with rubber forepart',
    lining: 'Soft drum-dyed calfskin & cushioned arch footbed',
    craftOrigin: 'Bandra Studio Bench, Mumbai',
    careNote: 'Wipe with a damp cloth and condition monthly with neutral beeswax cream.',
  },
  {
    id: 2,
    name: 'Verona Cream Court Sneaker',
    brand: 'Veloce Studio',
    category: 'Sneakers',
    price: 4899,
    rating: 4.8,
    reviewCount: 218,
    sizes: [6, 7, 8, 9, 10],
    stock: 'In Stock',
    img: veronaSneakerImg,
    desc: 'Minimalist low-top court silhouette in supple cream nappa leather.',
    upperMaterial: 'Supple Full-Grain Cream Nappa Leather',
    soleConstruction: 'Sidewall-stitched Margom-profile natural rubber cupsole',
    lining: 'Organic combed cotton collar & OrthoLite insole',
    craftOrigin: 'Veloce Atelier, Agra & Mumbai',
    careNote: 'Spot clean with mild soap foam and store with cedar shoe trees.',
  },
  {
    id: 3,
    name: 'Stratos Onyx Knit Runner',
    brand: 'AeroStride',
    category: 'Running',
    price: 5499,
    rating: 4.7,
    reviewCount: 96,
    sizes: [7, 8, 9, 10, 11],
    stock: 'In Stock',
    img: stratosRunnerImg,
    desc: 'Engineered 3D knit upper paired with dual-density responsive cushioning.',
    upperMaterial: 'Breathable Single-Piece 3D Engineered Knit',
    soleConstruction: 'Dual-density EVA nitrogen-infused midsole with carbon shank',
    lining: 'Moisture-wicking micro-perforated mesh',
    craftOrigin: 'AeroStride Lab, Bengaluru',
    careNote: 'Remove insoles and hand-wash gently in cool water; air dry.',
  },
  {
    id: 4,
    name: 'Milano Espresso Penny Loafer',
    brand: 'Craft & Co',
    category: 'Loafers & Boots',
    price: 7299,
    rating: 4.9,
    reviewCount: 84,
    sizes: [7, 8, 9, 10],
    stock: 'Only 3 Left',
    img: milanoLoaferImg,
    desc: 'Hand-stitched suede penny loafer with flexible leather outsole.',
    upperMaterial: 'Water-Repellent Italian Split Suede in Espresso',
    soleConstruction: 'Hand-sewn apron & flexible flex-welt leather outsole',
    lining: 'Unlined quarter with padded leather heel sock',
    craftOrigin: 'Craft & Co Workshop, Kanpur',
    careNote: 'Brush gently in one direction using a crepe or brass suede brush.',
  },
  {
    id: 5,
    name: 'Mayfair Leather Chelsea Boot',
    brand: 'Goodluck Heritage',
    category: 'Loafers & Boots',
    price: 8499,
    rating: 4.9,
    reviewCount: 117,
    sizes: [8, 9, 10, 11],
    stock: 'In Stock',
    img: mayfairChelseaBootImg,
    desc: 'Ankle-high calfskin Chelsea boot with elasticated gussets and storm welt.',
    upperMaterial: 'Whole-Cut Aniline Calfskin with Heavy-Gauge Elastic',
    soleConstruction: '360° Storm-Welted Commando-Lite Rubber Lug Sole',
    lining: 'Full glove-leather interior with shock-absorbing cork bed',
    craftOrigin: 'Bandra Studio Bench, Mumbai',
    careNote: 'Use boot trees after wear and polish with dark neutral cream.',
  },
  {
    id: 6,
    name: 'Sandstone Retro Trainer',
    brand: 'Veloce Studio',
    category: 'Sneakers',
    price: 4299,
    rating: 4.6,
    reviewCount: 163,
    sizes: [6, 7, 8, 9, 10],
    stock: 'In Stock',
    img: sandstoneTrainerImg,
    desc: 'Warm beige suede and mesh retro runner built for all-day city walking.',
    upperMaterial: 'Brushed Nubuck Suede & Heritage Ripstop Mesh',
    soleConstruction: 'Sculpted EVA wedge midsole with gum waffle tread',
    lining: 'Terry-cloth heel collar & perforated suede footbed',
    craftOrigin: 'Veloce Atelier, Agra & Mumbai',
    careNote: 'Protect suede panels with waterproof spray before monsoon wear.',
  },
  {
    id: 7,
    name: 'Savile Cognac Cap-Toe Oxford',
    brand: 'Goodluck Heritage',
    category: 'Formal',
    price: 7899,
    rating: 4.8,
    reviewCount: 129,
    sizes: [7, 8, 9, 10],
    stock: 'Only 2 Left',
    img: savileOxfordImg,
    desc: 'Burnished tan leather Oxford with closed lacing and memory-foam footbed.',
    upperMaterial: 'Hand-Burnished French Crust Leather in Cognac',
    soleConstruction: 'Goodyear-welted oak-bark leather sole with brass waist pegs',
    lining: 'Full vegetable-tanned kidskin lining',
    craftOrigin: 'Bandra Studio Bench, Mumbai',
    careNote: 'Apply cognac cream polish sparingly to preserve the hand-burnished patina.',
  },
  {
    id: 8,
    name: 'Solis Molded Leather Mule',
    brand: 'Craft & Co',
    category: 'Loafers & Boots',
    price: 3699,
    rating: 4.7,
    reviewCount: 74,
    sizes: [6, 7, 8, 9, 10],
    stock: 'In Stock',
    img: solisMuleImg,
    desc: 'Contoured cork-and-leather slip-on mule for effortless studio wear.',
    upperMaterial: 'Oil-Tanned Pull-Up Saddle Leather',
    soleConstruction: 'Anatomical Portuguese cork footbed & crepe outsole',
    lining: 'Suede-wrapped contoured arch bed',
    craftOrigin: 'Craft & Co Workshop, Kanpur',
    careNote: 'Condition leather straps lightly if exposed to dry weather.',
  },
];

const DEFAULT_PRODUCT_IMAGE_BY_ID: Record<number, string> = Object.fromEntries(
  PRODUCTS.map((p) => [p.id, p.img])
);

const LEGACY_ASSET_PATTERNS = [
  'lh3.googleusercontent.com/aida/',
  '/src/assets/images/',
  '/assets/hero_footwear_showcase',
  '/assets/kensington_leather_derby',
  '/assets/verona_court_sneaker',
  '/assets/stratos_knit_runner',
  '/assets/milano_suede_loafer',
  '/assets/savile_cognac_oxford',
  '/assets/mayfair_chelsea_boot',
  '/assets/sandstone_retro_trainer',
  '/assets/solis_leather_mule',
];

export function isLegacyAssetUrl(img?: string): boolean {
  if (!img) return true;
  if (img.startsWith('data:')) return false;
  return (
    img.startsWith('./assets/') ||
    img.startsWith('/assets/') ||
    LEGACY_ASSET_PATTERNS.some((pattern) => img.includes(pattern))
  );
}

export function resolveProductImage(productId: number, img?: string): string {
  if (isLegacyAssetUrl(img)) {
    return DEFAULT_PRODUCT_IMAGE_BY_ID[productId] || veronaSneakerImg;
  }
  return img as string;
}

export const INITIAL_BAG: BagItem[] = [
  {
    id: 2,
    name: 'Verona Cream Court Sneaker',
    brand: 'Veloce Studio',
    price: 4899,
    size: 9,
    qty: 1,
    img: PRODUCTS[1].img,
  },
  {
    id: 1,
    name: 'Kensington Leather Derby',
    brand: 'Goodluck Heritage',
    price: 6499,
    size: 9,
    qty: 1,
    img: PRODUCTS[0].img,
  },
];

export const SEEDED_ORDERS: OrderRecord[] = [
  {
    orderId: 'GL-2026-8412',
    invoiceNumber: 'INV-GL-2026-8412',
    placedAt: 'December 1, 2026 · 04:15 PM IST',
    estimatedDelivery: 'December 4, 2026',
    items: [
      {
        id: 1,
        name: 'Kensington Leather Derby',
        brand: 'Goodluck Heritage',
        price: 6499,
        size: 9,
        qty: 1,
        img: PRODUCTS[0].img,
      },
    ],
    subtotal: 6499,
    shipping: 0,
    total: 6499,
    paymentMethod: 'upi',
    paymentStatus: 'Paid',
    paymentRef: 'UPI-412098743211',
    payeeUpiId: 'sridevsureshkumar-1@okhdfcbank',
    address: {
      fullName: 'Aarav Mehta',
      phone: '+91 98204 51120',
      email: 'aarav.mehta@domain.in',
      street: '14 Pali Hill, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
    },
    stageIndex: 2,
  },
];

export const BRAND_OPTIONS = ['All', 'Goodluck Heritage', 'Veloce Studio', 'AeroStride', 'Craft & Co'];
export const SIZE_OPTIONS = ['All', '6', '7', '8', '9', '10', '11'];
export const PRICE_OPTIONS: { value: 'All' | 'under-4500' | '4500-7000' | 'above-7000'; label: string }[] = [
  { value: 'All', label: 'Any Price' },
  { value: 'under-4500', label: 'Under ₹4,500' },
  { value: '4500-7000', label: '₹4,500 – ₹7,000' },
  { value: 'above-7000', label: 'Above ₹7,000' },
];

export const STORE_VPA = 'sridevsureshkumar-1@okhdfcbank';
export const FREE_SHIPPING_THRESHOLD = 2999;
export const STANDARD_SHIPPING_FEE = 199;
