const templates = [
  { id: "discount", name: "Discount Frame", description: "High-contrast offer frame for sale campaigns.", defaultOffer: "Save 20% Today", note: "Use for cold traffic and seasonal promotions." },
  { id: "bestseller", name: "Bestseller Frame", description: "Trust-led frame for proven products.", defaultOffer: "Bestseller Pick", note: "Use for Advantage+ catalog tests and retargeting." },
  { id: "price_drop", name: "Price Drop Frame", description: "Compare-at price and urgency angle.", defaultOffer: "Price Dropped", note: "Use when compare-at price exists or promo pricing is live." },
  { id: "social_proof", name: "Social Proof Frame", description: "Review-style frame for credibility.", defaultOffer: "Loved By Customers", note: "Use for products with reviews or strong repeat purchase." },
  { id: "new_arrival", name: "New Arrival Frame", description: "Clean launch frame for new products.", defaultOffer: "New Arrival", note: "Use for fresh catalog drops and prospecting." }
];

let role = "agency_admin";
let products = [];
let selectedIds = [];
let selectedTemplate = "discount";
let performance = [
  { id: "perf-1", productId: "demo-1", productTitle: "AeroFlex Running Shoes", templateId: "discount", campaignName: "June Catalog Test", spend: 8200, impressions: 42000, clicks: 1113, purchases: 38, revenue: 132962 },
  { id: "perf-2", productId: "demo-2", productTitle: "Glow Ritual Serum", templateId: "social_proof", campaignName: "Beauty Retargeting", spend: 4700, impressions: 26000, clicks: 764, purchases: 44, revenue: 39556 },
  { id: "perf-3", productId: "demo-4", productTitle: "Leather Crossbody Bag", templateId: "bestseller", campaignName: "Fashion ASC Test", spend: 6100, impressions: 31000, clicks: 899, purchases: 21, revenue: 62979 }
];

const $ = (id) => document.getElementById(id);

window.addEventListener("DOMContentLoaded", async () => {
  bindEvents();
  renderTemplates();
  await importProducts();
});

function bindEvents() {
  $("agencyRole").addEventListener("click", () => setRole("agency_admin"));
  $("clientRole").addEventListener("click", () => setRole("client"));
  $("importProducts").addEventListener("click", importProducts);
  $("exportCsv").addEventListener("click", exportCsv);
  $("downloadBatch").addEventListener("click", () => selectedProducts().forEach(downloadCreative));
  $("generateCopy").addEventListener("click", generateCopy);
  $("performanceForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const product = products.find((item) => item.id === $("perfProduct").value);
    if (!product) return;
    performance.unshift({
      id: `manual-${Date.now()}`,
      productId: product.id,
      productTitle: product.title,
      templateId: selectedTemplate,
      campaignName: $("campaignName").value,
      spend: Number($("spend").value),
      impressions: Number($("impressions").value),
      clicks: Number($("clicks").value),
      purchases: Number($("purchases").value),
      revenue: Number($("revenue").value)
    });
    renderInsights();
  });
  ["brandName", "logoText", "primaryColor", "secondaryColor", "offerText", "cta"].forEach((id) => {
    $(id).addEventListener("input", renderQueue);
  });
}

function setRole(nextRole) {
  role = nextRole;
  $("agencyRole").classList.toggle("active", role === "agency_admin");
  $("clientRole").classList.toggle("active", role === "client");
  render();
}

async function importProducts() {
  $("importProducts").disabled = true;
  $("importProducts").textContent = "Importing...";
  try {
    const response = await fetch("/api/shopify/import");
    const payload = await response.json();
    products = payload.products;
    selectedIds = products.slice(0, 2).map((product) => product.id);
    $("importSource").textContent = payload.source;
    render();
  } finally {
    $("importProducts").disabled = false;
    $("importProducts").textContent = "Import Shopify";
  }
}

function render() {
  $("productCount").textContent = products.length;
  $("selectedCount").textContent = selectedIds.length;
  renderProducts();
  renderQueue();
  renderPerformanceProducts();
  renderInsights();
}

function renderProducts() {
  const visible = role === "client" ? selectedProducts() : products;
  $("productList").innerHTML = visible.map((product) => `
    <label class="productRow">
      <input type="checkbox" ${selectedIds.includes(product.id) ? "checked" : ""} data-product-id="${product.id}" />
      <img src="${product.imageUrl}" alt="" />
      <span>
        <strong>${escapeHtml(product.title)}</strong>
        <small>${escapeHtml(product.collection || "Uncategorized")} · ${product.inventoryStatus.replaceAll("_", " ")}</small>
      </span>
    </label>
  `).join("");

  document.querySelectorAll("[data-product-id]").forEach((input) => {
    input.addEventListener("change", (event) => {
      const id = event.target.dataset.productId;
      selectedIds = event.target.checked ? [...selectedIds, id] : selectedIds.filter((item) => item !== id);
      render();
    });
  });
}

function renderTemplates() {
  $("templateGrid").innerHTML = templates.map((template) => `
    <button class="template ${template.id === selectedTemplate ? "active" : ""}" data-template-id="${template.id}">
      <strong>${template.name}</strong>
      <span>${template.description}</span>
    </button>
  `).join("");

  document.querySelectorAll("[data-template-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const template = templates.find((item) => item.id === button.dataset.templateId);
      selectedTemplate = template.id;
      $("offerText").value = template.defaultOffer;
      $("campaignNote").value = template.note;
      renderTemplates();
      renderQueue();
      renderInsights();
    });
  });
}

function renderQueue() {
  const selected = selectedProducts();
  $("selectedCount").textContent = selected.length;
  $("queueLabel").textContent = `${selected.length} products ready for export`;
  $("creativeQueue").innerHTML = selected.map((product) => `
    <article class="creativeCard">
      <div class="mockCreative" style="border-color:${brand().primaryColor}">
        <div class="mockTop" style="background:${brand().primaryColor}">${escapeHtml(brand().logoText)}</div>
        <img src="${product.imageUrl}" alt="" />
        <strong>${escapeHtml($("offerText").value)}</strong>
        <span>${escapeHtml(product.title)}</span>
        <button style="background:${brand().secondaryColor}">${escapeHtml(brand().cta)}</button>
      </div>
      <button data-download-id="${product.id}">Download PNG</button>
    </article>
  `).join("");

  document.querySelectorAll("[data-download-id]").forEach((button) => {
    button.addEventListener("click", () => {
      const product = products.find((item) => item.id === button.dataset.downloadId);
      if (product) downloadCreative(product);
    });
  });
}

function renderPerformanceProducts() {
  $("perfProduct").innerHTML = products.map((product) => `<option value="${product.id}">${escapeHtml(product.title)}</option>`).join("");
}

function renderInsights() {
  const insights = templates.map((template) => {
    const rows = performance.filter((record) => record.templateId === template.id);
    const spend = sum(rows.map((row) => row.spend));
    const impressions = sum(rows.map((row) => row.impressions));
    const clicks = sum(rows.map((row) => row.clicks));
    const purchases = sum(rows.map((row) => row.purchases));
    const revenue = sum(rows.map((row) => row.revenue));
    const ctr = impressions ? clicks / impressions : 0;
    const cpc = clicks ? spend / clicks : 0;
    const cpa = purchases ? spend / purchases : null;
    const roas = spend ? revenue / spend : 0;
    return { template, spend, ctr, cpc, cpa, roas, recommendation: recommendation(template.name, ctr, cpa, roas, spend) };
  }).filter((item) => item.spend > 0).sort((a, b) => b.roas - a.roas);

  $("insightList").innerHTML = insights.map((insight) => `
    <article>
      <strong>${insight.template.name}</strong>
      <span>CTR ${(insight.ctr * 100).toFixed(2)}% · CPC ₹${insight.cpc.toFixed(0)} · ROAS ${insight.roas.toFixed(2)}</span>
      <p>${insight.recommendation}</p>
    </article>
  `).join("");
}

async function generateCopy() {
  const product = selectedProducts()[0] || products[0];
  if (!product) return;
  $("generateCopy").disabled = true;
  $("generateCopy").textContent = "Writing...";
  try {
    const response = await fetch("/api/copy/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product, templateId: selectedTemplate, brand: brand(), offerText: $("offerText").value })
    });
    const payload = await response.json();
    $("copyBox").classList.remove("hidden");
    $("copyBox").innerHTML = `<h3>Ad Copy Ideas</h3>${Object.entries(payload.ideas).map(([group, values]) => `
      <div><strong>${group}</strong><ul>${values.map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul></div>
    `).join("")}`;
  } finally {
    $("generateCopy").disabled = false;
    $("generateCopy").textContent = "Generate AI Copy";
  }
}

async function downloadCreative(product) {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");
  const settings = brand();
  const image = await loadImage(product.imageUrl);

  ctx.fillStyle = "#f7f7f4";
  ctx.fillRect(0, 0, 1080, 1080);
  roundedRect(ctx, 36, 36, 1008, 1008, 34, "#fff", settings.primaryColor, 18);
  roundedRect(ctx, 36, 36, 1008, 150, 34, settings.primaryColor);
  roundedRect(ctx, 36, 894, 1008, 150, 34, settings.secondaryColor);
  roundedRect(ctx, 82, 165, 470, 86, 43, settings.secondaryColor);

  ctx.fillStyle = "#fff";
  ctx.font = "800 42px Arial";
  ctx.fillText(settings.logoText, 82, 112);
  ctx.textAlign = "right";
  ctx.font = "800 36px Arial";
  ctx.fillText(template().name, 998, 112);
  ctx.textAlign = "left";

  drawContainedImage(ctx, image, 180, 210, 720, 520);
  ctx.fillStyle = "rgba(255,255,255,.92)";
  roundFill(ctx, 98, 740, 884, 120, 24);
  ctx.fillStyle = "#171717";
  ctx.font = "800 36px Arial";
  ctx.fillText(trim(product.title, 52), 132, 790);
  ctx.fillStyle = settings.primaryColor;
  ctx.font = "800 34px Arial";
  ctx.fillText(formatCurrency(product.price), 132, 838);
  if (product.compareAtPrice) {
    ctx.fillStyle = "#777";
    ctx.font = "28px Arial";
    ctx.fillText(formatCurrency(product.compareAtPrice), 278, 838);
  }

  ctx.fillStyle = "#111";
  ctx.font = "900 38px Arial";
  ctx.textAlign = "center";
  ctx.fillText(trim($("offerText").value, 34), 317, 221);
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff";
  ctx.font = "900 44px Arial";
  ctx.fillText(settings.cta, 132, 986);
  ctx.textAlign = "right";
  ctx.font = "700 28px Arial";
  ctx.fillText("Ready for Meta Ads", 958, 986);

  const link = document.createElement("a");
  link.download = `${slugify(product.title)}-${selectedTemplate}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

function exportCsv() {
  const rows = selectedProducts().map((product) => ({
    product_id: product.id,
    product_title: product.title,
    product_url: product.productUrl,
    template: selectedTemplate,
    offer: $("offerText").value,
    cta: brand().cta,
    campaign_notes: $("campaignNote").value,
    file_name: `${slugify(product.title)}-${selectedTemplate}.png`
  }));
  const csv = [Object.keys(rows[0] || {}).join(","), ...rows.map((row) => Object.values(row).map(csvCell).join(","))].join("\n");
  const link = document.createElement("a");
  link.download = "meta-catalog-creative-export.csv";
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.click();
}

function selectedProducts() {
  return products.filter((product) => selectedIds.includes(product.id));
}

function brand() {
  return {
    brandName: $("brandName").value,
    logoText: $("logoText").value,
    primaryColor: $("primaryColor").value,
    secondaryColor: $("secondaryColor").value,
    cta: $("cta").value
  };
}

function template() {
  return templates.find((item) => item.id === selectedTemplate) || templates[0];
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function drawContainedImage(ctx, image, x, y, width, height) {
  const ratio = Math.min(width / image.width, height / image.height);
  const drawWidth = image.width * ratio;
  const drawHeight = image.height * ratio;
  ctx.drawImage(image, x + (width - drawWidth) / 2, y + (height - drawHeight) / 2, drawWidth, drawHeight);
}

function roundedRect(ctx, x, y, width, height, radius, fill, stroke, strokeWidth = 0) {
  roundPath(ctx, x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}

function roundFill(ctx, x, y, width, height, radius) {
  roundPath(ctx, x, y, width, height, radius);
  ctx.fill();
}

function roundPath(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function recommendation(templateName, ctr, cpa, roas, spend) {
  if (!spend) return `${templateName} needs data before judging.`;
  if (roas >= 4) return `${templateName} is a scaling candidate. Increase test budget carefully.`;
  if (ctr >= 0.025 && cpa !== null) return `${templateName} is getting attention. Improve offer or landing page next.`;
  if (ctr < 0.015) return `${templateName} has weak thumb-stop power. Refresh hook and frame contrast.`;
  return `${templateName} is acceptable but not a clear winner yet. Keep testing.`;
}

function sum(values) {
  return values.reduce((total, value) => total + value, 0);
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function csvCell(value) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character]));
}

function trim(value, maxLength) {
  return value.length > maxLength ? `${value.slice(0, maxLength - 1)}...` : value;
}
