export type UserRole = "agency_admin" | "client";

export type Product = {
  id: string;
  title: string;
  price: number;
  compareAtPrice?: number;
  imageUrl: string;
  collection?: string;
  tags: string[];
  inventoryStatus: "in_stock" | "low_stock" | "out_of_stock";
  productUrl: string;
};

export type CreativeTemplateId =
  | "discount"
  | "bestseller"
  | "price_drop"
  | "social_proof"
  | "new_arrival";

export type CreativeTemplate = {
  id: CreativeTemplateId;
  name: string;
  description: string;
  defaultOffer: string;
  campaignNote: string;
};

export type BrandSettings = {
  brandName: string;
  primaryColor: string;
  secondaryColor: string;
  fontStyle: "bold" | "clean" | "premium";
  logoText: string;
  cta: string;
};

export type CreativeRequest = {
  product: Product;
  templateId: CreativeTemplateId;
  brand: BrandSettings;
  offerText: string;
};

export type PerformanceRecord = {
  id: string;
  productId: string;
  productTitle: string;
  templateId: CreativeTemplateId;
  campaignName: string;
  spend: number;
  impressions: number;
  clicks: number;
  purchases: number;
  revenue: number;
};

export type TemplateInsight = {
  templateId: CreativeTemplateId;
  spend: number;
  ctr: number;
  cpc: number;
  cpa: number | null;
  roas: number;
  recommendation: string;
};
