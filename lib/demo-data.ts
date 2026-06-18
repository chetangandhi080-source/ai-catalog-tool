import type { PerformanceRecord, Product } from "@/lib/types";

export const demoProducts: Product[] = [
  {
    id: "demo-1",
    title: "AeroFlex Running Shoes With Responsive Foam Sole",
    price: 2499,
    compareAtPrice: 3499,
    imageUrl: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&auto=format&fit=crop",
    collection: "Footwear",
    tags: ["running", "bestseller", "sale"],
    inventoryStatus: "in_stock",
    productUrl: "https://example.com/products/aeroflex-running-shoes"
  },
  {
    id: "demo-2",
    title: "Glow Ritual Vitamin C Face Serum",
    price: 899,
    compareAtPrice: 1199,
    imageUrl: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=900&auto=format&fit=crop",
    collection: "Beauty",
    tags: ["skincare", "new", "women"],
    inventoryStatus: "low_stock",
    productUrl: "https://example.com/products/glow-ritual-serum"
  },
  {
    id: "demo-3",
    title: "Minimal Ceramic Coffee Mug Set",
    price: 1299,
    imageUrl: "https://images.unsplash.com/photo-1517256064527-09c73fc73e38?w=900&auto=format&fit=crop",
    collection: "Home",
    tags: ["home", "gift", "premium"],
    inventoryStatus: "in_stock",
    productUrl: "https://example.com/products/ceramic-mug-set"
  },
  {
    id: "demo-4",
    title: "Everyday Leather Crossbody Bag",
    price: 2199,
    compareAtPrice: 2999,
    imageUrl: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=900&auto=format&fit=crop",
    collection: "Accessories",
    tags: ["fashion", "bestseller", "women"],
    inventoryStatus: "in_stock",
    productUrl: "https://example.com/products/leather-crossbody-bag"
  }
];

export const demoPerformance: PerformanceRecord[] = [
  {
    id: "perf-1",
    productId: "demo-1",
    productTitle: "AeroFlex Running Shoes",
    templateId: "discount",
    campaignName: "June Catalog Test",
    spend: 8200,
    impressions: 42000,
    clicks: 1113,
    purchases: 38,
    revenue: 132962
  },
  {
    id: "perf-2",
    productId: "demo-2",
    productTitle: "Glow Ritual Serum",
    templateId: "social_proof",
    campaignName: "Beauty Retargeting",
    spend: 4700,
    impressions: 26000,
    clicks: 764,
    purchases: 44,
    revenue: 39556
  },
  {
    id: "perf-3",
    productId: "demo-4",
    productTitle: "Leather Crossbody Bag",
    templateId: "bestseller",
    campaignName: "Fashion ASC Test",
    spend: 6100,
    impressions: 31000,
    clicks: 899,
    purchases: 21,
    revenue: 62979
  }
];
