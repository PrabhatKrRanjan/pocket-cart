export interface SeedSeller {
  name: string;
  slug: string;
  tagline: string;
  rating: number;
  reviewCount: number;
  totalOrders: number;
  verified: boolean;
  dispatchCity: string;
  responseTime: string;
  returnPolicy: string;
  warrantySummary: string;
}

export const SEED_SELLERS: SeedSeller[] = [
  {
    name: 'Northstar Direct',
    slug: 'northstar-direct',
    tagline: 'Authorized brand distributor with same-day dispatch',
    rating: 4.9,
    reviewCount: 4820,
    totalOrders: 18420,
    verified: true,
    dispatchCity: 'Bengaluru',
    responseTime: 'Replies in 5 mins',
    returnPolicy: '10-day free doorstep exchange',
    warrantySummary: 'Full official brand warranty',
  },
  {
    name: 'Atelier Commerce',
    slug: 'atelier-commerce',
    tagline: 'Curated fashion & lifestyle house across metro hubs',
    rating: 4.7,
    reviewCount: 2190,
    totalOrders: 9310,
    verified: true,
    dispatchCity: 'Mumbai',
    responseTime: 'Replies in 12 mins',
    returnPolicy: '7-day easy replacement & refund',
    warrantySummary: '1-year seller protection',
  },
  {
    name: 'VoltHub Retail',
    slug: 'volthub-retail',
    tagline: 'Electronics & audio specialists since 2019',
    rating: 4.8,
    reviewCount: 3560,
    totalOrders: 14100,
    verified: true,
    dispatchCity: 'Delhi NCR',
    responseTime: 'Replies in 8 mins',
    returnPolicy: '7-day replacement for defects',
    warrantySummary: '2-year extended care eligible',
  },
  {
    name: 'Mercantile Co.',
    slug: 'mercantile-co',
    tagline: 'Everyday goods with competitive value pricing',
    rating: 4.5,
    reviewCount: 1240,
    totalOrders: 5280,
    verified: true,
    dispatchCity: 'Hyderabad',
    responseTime: 'Replies in 20 mins',
    returnPolicy: '7-day standard return',
    warrantySummary: '6-month seller guarantee',
  },
  {
    name: 'Harbor Loft Supply',
    slug: 'harbor-loft-supply',
    tagline: 'Design-led home, carry, and travel accessories',
    rating: 4.6,
    reviewCount: 980,
    totalOrders: 4120,
    verified: true,
    dispatchCity: 'Pune',
    responseTime: 'Replies in 15 mins',
    returnPolicy: '14-day hassle-free return',
    warrantySummary: '2-year hardware warranty',
  },
];

export const OFFLINE_FALLBACK_PRODUCTS = [
  {
    title: 'Merino Structured Overshirt',
    slug: 'merino-structured-overshirt',
    sku: 'APP-MRN-101',
    brand: 'Kora Studio',
    categorySlug: 'mens-shirts',
    categoryName: 'Menswear',
    parentGroup: 'Fashion',
    description: 'Heavyweight Australian merino blend overshirt tailored for year-round layering.',
    price: 89,
    mrp: 135,
    stock: 28,
    images: ['https://picsum.photos/seed/merino-overshirt-1/900/900', 'https://picsum.photos/seed/merino-overshirt-2/900/900'],
  },
  {
    title: 'Apex Court Leather Sneakers',
    slug: 'apex-court-leather-sneakers',
    sku: 'FTW-APX-201',
    brand: 'Veloce Lab',
    categorySlug: 'mens-shoes',
    categoryName: "Men's Shoes",
    parentGroup: 'Footwear & Bags',
    description: 'Full-grain calfskin low-top court trainers stitched onto a durable cupsole.',
    price: 118,
    mrp: 169,
    stock: 26,
    images: ['https://picsum.photos/seed/apex-sneakers-1/900/900', 'https://picsum.photos/seed/apex-sneakers-2/900/900'],
  },
  {
    title: 'NovaPhone X1 Pro 5G',
    slug: 'novaphone-x1-pro-5g',
    sku: 'PHN-NVX-401',
    brand: 'NovaMobile',
    categorySlug: 'smartphones',
    categoryName: 'Smartphones',
    parentGroup: 'Electronics',
    description: '6.3-inch 120Hz LTPO OLED flagship with triple 50MP optics and titanium frame.',
    price: 699,
    mrp: 849,
    stock: 15,
    images: ['https://picsum.photos/seed/novaphone-x1-1/900/900', 'https://picsum.photos/seed/novaphone-x1-2/900/900'],
  },
  {
    title: 'Chrono Field Automatic 39mm',
    slug: 'chrono-field-automatic-39mm',
    sku: 'WTC-CHF-501',
    brand: 'Meridian Time',
    categorySlug: 'mens-watches',
    categoryName: "Men's Watches",
    parentGroup: 'Footwear & Bags',
    description: 'Brushed 316L steel automatic field watch with sapphire crystal and exhibition back.',
    price: 229,
    mrp: 320,
    stock: 14,
    images: ['https://picsum.photos/seed/chrono-field-watch-1/900/900', 'https://picsum.photos/seed/chrono-field-watch-2/900/900'],
  },
] as const;
