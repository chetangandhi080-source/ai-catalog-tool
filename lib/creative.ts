import sharp from "sharp";
import { getTemplate } from "@/lib/templates";
import type { CreativeRequest } from "@/lib/types";

const CANVAS_SIZE = 1080;

export async function generateCreativePng(request: CreativeRequest) {
  const imageBuffer = await fetchImage(request.product.imageUrl);
  const productImage = await sharp(imageBuffer)
    .resize(720, 720, { fit: "contain", background: "#ffffff00" })
    .png()
    .toBuffer();

  const svg = buildFrameSvg(request);

  return sharp({
    create: {
      width: CANVAS_SIZE,
      height: CANVAS_SIZE,
      channels: 4,
      background: "#ffffff"
    }
  })
    .composite([
      { input: Buffer.from(svg), top: 0, left: 0 },
      { input: productImage, top: 210, left: 180 }
    ])
    .png()
    .toBuffer();
}

function buildFrameSvg(request: CreativeRequest) {
  const template = getTemplate(request.templateId);
  const primary = sanitizeColor(request.brand.primaryColor);
  const secondary = sanitizeColor(request.brand.secondaryColor);
  const title = escapeXml(trimText(request.product.title, 52));
  const offer = escapeXml(trimText(request.offerText || template.defaultOffer, 34));
  const cta = escapeXml(trimText(request.brand.cta, 24));
  const brand = escapeXml(trimText(request.brand.logoText || request.brand.brandName, 22));
  const price = formatCurrency(request.product.price);
  const compare = request.product.compareAtPrice ? formatCurrency(request.product.compareAtPrice) : "";
  const fontWeight = request.brand.fontStyle === "premium" ? 600 : 800;

  return `
  <svg width="${CANVAS_SIZE}" height="${CANVAS_SIZE}" xmlns="http://www.w3.org/2000/svg">
    <rect width="1080" height="1080" fill="#f7f7f4"/>
    <rect x="36" y="36" width="1008" height="1008" rx="34" fill="#ffffff" stroke="${primary}" stroke-width="18"/>
    <rect x="36" y="36" width="1008" height="150" rx="34" fill="${primary}"/>
    <rect x="36" y="894" width="1008" height="150" rx="34" fill="${secondary}"/>
    <text x="82" y="112" font-family="Arial, Helvetica, sans-serif" font-size="42" font-weight="800" fill="#ffffff">${brand}</text>
    <text x="998" y="112" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="800" fill="#ffffff">${template.name}</text>
    <rect x="92" y="210" width="896" height="650" rx="26" fill="#ffffff"/>
    <rect x="98" y="740" width="884" height="120" rx="24" fill="#ffffff" opacity="0.92"/>
    <text x="132" y="790" font-family="Arial, Helvetica, sans-serif" font-size="36" font-weight="${fontWeight}" fill="#171717">${title}</text>
    <text x="132" y="838" font-family="Arial, Helvetica, sans-serif" font-size="34" font-weight="800" fill="${primary}">${price}</text>
    ${compare ? `<text x="278" y="838" font-family="Arial, Helvetica, sans-serif" font-size="28" fill="#777777" text-decoration="line-through">${compare}</text>` : ""}
    <rect x="82" y="165" width="470" height="86" rx="43" fill="${secondary}"/>
    <text x="317" y="221" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="38" font-weight="900" fill="#111111">${offer}</text>
    <text x="132" y="986" font-family="Arial, Helvetica, sans-serif" font-size="44" font-weight="900" fill="#ffffff">${cta}</text>
    <text x="958" y="986" text-anchor="end" font-family="Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#ffffff">Ready for Meta Ads</text>
  </svg>`;
}

async function fetchImage(url: string) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Image fetch failed with ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

function sanitizeColor(color: string) {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#111827";
}

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function trimText(value: string, maxLength: number) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}...` : value;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(value);
}
