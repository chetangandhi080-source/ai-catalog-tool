import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const publicRoot = join(root, "static");
const port = Number(process.env.PORT ?? 3000);

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

    if (url.pathname === "/api/shopify/import") {
      const products = await importShopifyProducts();
      return sendJson(response, {
        products,
        source: process.env.SHOPIFY_STORE_DOMAIN ? "shopify" : "demo"
      });
    }

    if (url.pathname === "/api/copy/generate" && request.method === "POST") {
      const body = await readJson(request);
      const ideas = await generateCopyIdeas(body);
      return sendJson(response, ideas);
    }

    const safePath = url.pathname === "/" ? "/index.html" : url.pathname;
    const filePath = normalize(join(publicRoot, safePath));

    if (!filePath.startsWith(publicRoot)) {
      response.writeHead(403);
      return response.end("Forbidden");
    }

    const file = await readFile(filePath);
    response.writeHead(200, { "Content-Type": contentType(filePath) });
    response.end(file);
  } catch (error) {
    response.writeHead(500, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: error instanceof Error ? error.message : "Server error" }));
  }
});

server.listen(port, () => {
  console.log(`AI Catalog Ad Tool running at http://localhost:${port}`);
});

function sendJson(response, payload) {
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
}

function contentType(filePath) {
  const type = extname(filePath);
  if (type === ".css") return "text/css";
  if (type === ".js") return "application/javascript";
  if (type === ".svg") return "image/svg+xml";
  return "text/html";
}

async function importShopifyProducts() {
  const storeDomain = process.env.SHOPIFY_STORE_DOMAIN;
  const accessToken = process.env.SHOPIFY_ADMIN_ACCESS_TOKEN;

  if (!storeDomain || !accessToken) return demoProducts;

  const shopifyResponse = await fetch(`https://${storeDomain}/admin/api/2025-04/graphql.json`, {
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
    })
  });

  if (!shopifyResponse.ok) throw new Error(`Shopify import failed with ${shopifyResponse.status}`);
  const payload = await shopifyResponse.json();

  return payload.data.products.edges
    .map((edge) => edge.node)
    .filter((node) => node.featuredImage?.url && node.variants.edges[0])
    .map((node) => {
      const variant = node.variants.edges[0].node;
      const inventory = node.totalInventory ?? 0;
      return {
        id: node.id,
        title: node.title,
        price: Number(variant.price),
        compareAtPrice: variant.compareAtPrice ? Number(variant.compareAtPrice) : undefined,
        imageUrl: node.featuredImage.url,
        collection: node.collections.edges[0]?.node.title ?? "Uncategorized",
        tags: node.tags,
        inventoryStatus: inventory <= 0 ? "out_of_stock" : inventory < 10 ? "low_stock" : "in_stock",
        productUrl: `https://${storeDomain}/products/${node.handle}`
      };
    });
}

async function generateCopyIdeas(body) {
  if (!process.env.OPENAI_API_KEY) {
    return { source: "fallback", ideas: fallbackCopy(body) };
  }

  const openaiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
    },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You write concise Meta ad copy for ecommerce catalog ads. Return JSON only."
        },
        {
          role: "user",
          content: JSON.stringify({
            product: body.product?.title,
            price: body.product?.price,
            compareAtPrice: body.product?.compareAtPrice,
            offer: body.offerText,
            brand: body.brand?.brandName,
            requestedFormat: {
              hooks: "array of 3 short hooks",
              headlines: "array of 3 headlines under 40 characters",
              primaryText: "array of 3 primary text options under 125 characters"
            }
          })
        }
      ]
    })
  });

  if (!openaiResponse.ok) return { source: "fallback", ideas: fallbackCopy(body) };
  const payload = await openaiResponse.json();
  const content = payload.choices?.[0]?.message?.content;
  return { source: "openai", ideas: content ? JSON.parse(content) : fallbackCopy(body) };
}

function fallbackCopy(body) {
  const title = body.product?.title ?? "this product";
  const offer = body.offerText ?? "Shop Now";
  return {
    hooks: [`${offer} on ${title}`, `Make ${title} your next bestseller`, `A stronger frame for ${title}`],
    headlines: [offer, "Shop The Drop", "Limited Stock"],
    primaryText: [
      `${title} is ready for your next catalog ad test.`,
      `Give shoppers a clearer reason to click with ${offer}.`,
      "Export this creative, upload it to Meta, and track CTR, CPA, and ROAS."
    ]
  };
}

const demoProducts = [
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
