import { NextResponse } from "next/server";
import { importShopifyProducts } from "@/lib/shopify";

export async function GET() {
  try {
    const products = await importShopifyProducts();
    return NextResponse.json({
      products,
      source: process.env.SHOPIFY_STORE_DOMAIN ? "shopify" : "demo"
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to import Shopify products"
      },
      { status: 500 }
    );
  }
}
