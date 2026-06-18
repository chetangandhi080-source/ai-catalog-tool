import { demoProducts } from "@/lib/demo-data";
import type { Product } from "@/lib/types";

type ShopifyProductNode = {
  id: string;
  title: string;
  handle: string;
  tags: string[];
  totalInventory: number | null;
  featuredImage?: { url: string } | null;
  collections: { edges: { node: { title: string } }[] };
  variants: {
    edges: {
      node: {
        price: string;
        compareAtPrice?: string | null;
      };
    }[];
  };
};

export async function importShopifyProducts(): Promise<Product[]> {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;

  if (!storeDomain || !accessToken) {
    return demoProducts;
  }

  const response = await fetch(`https://${storeDomain}/admin/api/2025-04/graphql.json`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Access-Token": accessToken
    },
    body: JSON.stringify({
      query: `query ProductsForCatalogTool($first: Int!) {
        products(first: $first, query: "status:active") {
          edges {
            node {
              id
              title
              handle
              tags
              totalInventory
              featuredImage { url }
              collections(first: 1) { edges { node { title } } }
              variants(first: 1) { edges { node { price compareAtPrice } } }
            }
          }
        }
      }`,
      variables: { first: 50 }
    }),
    next: { revalidate: 300 }
  });

  if (!response.ok) {
    throw new Error(`Shopify import failed with ${response.status}`);
  }

  const payload = await response.json();
  const nodes: ShopifyProductNode[] = payload.data.products.edges.map((edge: { node: ShopifyProductNode }) => edge.node);

  return nodes
    .filter((node) => node.featuredImage?.url && node.variants.edges[0])
    .map((node) => {
      const variant = node.variants.edges[0].node;
      const inventory = node.totalInventory ?? 0;
      return {
        id: node.id,
        title: node.title,
        price: Number(variant.price),
        compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : undefined,
        imageUrl: node.featuredImage?.url ?? "",
        collection: node.collections.edges[0]?.node.title,
        tags: node.tags,
        inventoryStatus: inventory <= 0 ? "out_of_stock" : inventory < 10 ? "low_stock" : "in_stock",
        productUrl: `https://${storeDomain}/products/${node.handle}`
      };
    });
}
