import type { CreativeTemplate } from "@/lib/types";

export const creativeTemplates: CreativeTemplate[] = [
  {
    id: "discount",
    name: "Discount Frame",
    description: "High-contrast offer frame for sale campaigns.",
    defaultOffer: "Save 20% Today",
    campaignNote: "Use for cold traffic and seasonal promotions."
  },
  {
    id: "bestseller",
    name: "Bestseller Frame",
    description: "Trust-led frame for proven products.",
    defaultOffer: "Bestseller Pick",
    campaignNote: "Use for Advantage+ catalog tests and retargeting."
  },
  {
    id: "price_drop",
    name: "Price Drop Frame",
    description: "Compare-at price and urgency angle.",
    defaultOffer: "Price Dropped",
    campaignNote: "Use when compare-at price exists or promo pricing is live."
  },
  {
    id: "social_proof",
    name: "Social Proof Frame",
    description: "Review-style frame for credibility.",
    defaultOffer: "Loved By Customers",
    campaignNote: "Use for products with reviews or strong repeat purchase."
  },
  {
    id: "new_arrival",
    name: "New Arrival Frame",
    description: "Clean launch frame for new products.",
    defaultOffer: "New Arrival",
    campaignNote: "Use for fresh catalog drops and prospecting."
  }
];

export function getTemplate(id: CreativeTemplate["id"]) {
  return creativeTemplates.find((template) => template.id === id) ?? creativeTemplates[0];
}
