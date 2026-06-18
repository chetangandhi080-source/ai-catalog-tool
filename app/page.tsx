"use client";

import { useMemo, useState } from "react";
import { demoPerformance, demoProducts } from "@/lib/demo-data";
import { getTemplateInsights } from "@/lib/analytics";
import { creativeTemplates } from "@/lib/templates";
import type { BrandSettings, CreativeTemplateId, PerformanceRecord, Product, UserRole } from "@/lib/types";

const defaultBrand: BrandSettings = {
  brandName: "GrowthFrame Studio",
  primaryColor: "#111827",
  secondaryColor: "#facc15",
  fontStyle: "bold",
  logoText: "GROWTHFRAME",
  cta: "Shop Now"
};

export default function Home() {
  const [role, setRole] = useState<UserRole>("agency_admin");
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([demoProducts[0].id, demoProducts[1].id]);
  const [selectedTemplate, setSelectedTemplate] = useState<CreativeTemplateId>("discount");
  const [brand, setBrand] = useState<BrandSettings>(defaultBrand);
  const [offerText, setOfferText] = useState("Save 20% Today");
  const [campaignNote, setCampaignNote] = useState("Manual Meta upload - June catalog test");
  const [performance, setPerformance] = useState<PerformanceRecord[]>(demoPerformance);
  const [copyIdeas, setCopyIdeas] = useState<Record<string, string[]> | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [isGeneratingCopy, setIsGeneratingCopy] = useState(false);
  const [importSource, setImportSource] = useState("demo");

  const selectedProducts = products.filter((product) => selectedProductIds.includes(product.id));
  const insights = useMemo(() => getTemplateInsights(performance), [performance]);
  const visibleProducts = role === "client" ? selectedProducts : products;

  async function importProducts() {
    setIsImporting(true);
    try {
      const response = await fetch("/api/shopify/import");
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error ?? "Import failed");
      setProducts(payload.products);
      setSelectedProductIds(payload.products.slice(0, 2).map((product: Product) => product.id));
      setImportSource(payload.source);
    } finally {
      setIsImporting(false);
    }
  }

  async function generateCreative(product: Product) {
    const response = await fetch("/api/creative/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product, templateId: selectedTemplate, brand, offerText })
    });
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugify(product.title)}-${selectedTemplate}.png`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function generateCopy() {
    const product = selectedProducts[0] ?? products[0];
    if (!product) return;
    setIsGeneratingCopy(true);
    try {
      const response = await fetch("/api/copy/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product, templateId: selectedTemplate, brand, offerText })
      });
      const payload = await response.json();
      setCopyIdeas(payload.ideas);
    } finally {
      setIsGeneratingCopy(false);
    }
  }

  function exportCsv() {
    const rows = selectedProducts.map((product) => ({
      product_id: product.id,
      product_title: product.title,
      product_url: product.productUrl,
      template: selectedTemplate,
      offer: offerText,
      cta: brand.cta,
      campaign_notes: campaignNote,
      file_name: `${slugify(product.title)}-${selectedTemplate}.png`
    }));
    const csv = [
      Object.keys(rows[0] ?? {}).join(","),
      ...rows.map((row) => Object.values(row).map(csvCell).join(","))
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meta-catalog-creative-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function addPerformanceRecord(formData: FormData) {
    const product = products.find((item) => item.id === formData.get("productId"));
    if (!product) return;
    setPerformance((current) => [
      {
        id: `manual-${Date.now()}`,
        productId: product.id,
        productTitle: product.title,
        templateId: selectedTemplate,
        campaignName: String(formData.get("campaignName") || "Manual campaign"),
        spend: Number(formData.get("spend") || 0),
        impressions: Number(formData.get("impressions") || 0),
        clicks: Number(formData.get("clicks") || 0),
        purchases: Number(formData.get("purchases") || 0),
        revenue: Number(formData.get("revenue") || 0)
      },
      ...current
    ]);
  }

  return (
    <main>
      <header className="topbar">
        <div>
          <p className="eyebrow">AI Catalog Ad Tool</p>
          <h1>Meta-ready catalog creatives from Shopify products</h1>
        </div>
        <div className="roleSwitch" aria-label="Role switch">
          <button className={role === "agency_admin" ? "active" : ""} onClick={() => setRole("agency_admin")}>Agency</button>
          <button className={role === "client" ? "active" : ""} onClick={() => setRole("client")}>Client</button>
        </div>
      </header>

      <section className="metrics">
        <Metric label="Products" value={products.length.toString()} />
        <Metric label="Selected" value={selectedProducts.length.toString()} />
        <Metric label="Templates" value={creativeTemplates.length.toString()} />
        <Metric label="Import source" value={importSource} />
      </section>

      <section className="workspace">
        <aside className="panel">
          <div className="panelHeader">
            <h2>Catalog</h2>
            {role === "agency_admin" && (
              <button onClick={importProducts} disabled={isImporting}>{isImporting ? "Importing..." : "Import Shopify"}</button>
            )}
          </div>
          <div className="filters">
            <span>Filter-ready fields: collection, tag, price, stock</span>
          </div>
          <div className="productList">
            {visibleProducts.map((product) => (
              <label className="productRow" key={product.id}>
                <input
                  type="checkbox"
                  checked={selectedProductIds.includes(product.id)}
                  onChange={(event) => {
                    setSelectedProductIds((current) =>
                      event.target.checked ? [...current, product.id] : current.filter((id) => id !== product.id)
                    );
                  }}
                />
                <img src={product.imageUrl} alt="" />
                <span>
                  <strong>{product.title}</strong>
                  <small>{product.collection ?? "Uncategorized"} · {product.inventoryStatus.replaceAll("_", " ")}</small>
                </span>
              </label>
            ))}
          </div>
        </aside>

        <section className="panel builder">
          <div className="panelHeader">
            <h2>Creative Builder</h2>
            <button onClick={exportCsv} disabled={!selectedProducts.length}>Export CSV</button>
          </div>

          <div className="templateGrid">
            {creativeTemplates.map((template) => (
              <button
                key={template.id}
                className={selectedTemplate === template.id ? "template active" : "template"}
                onClick={() => {
                  setSelectedTemplate(template.id);
                  setOfferText(template.defaultOffer);
                  setCampaignNote(template.campaignNote);
                }}
              >
                <strong>{template.name}</strong>
                <span>{template.description}</span>
              </button>
            ))}
          </div>

          <div className="formGrid">
            <label>Brand name<input value={brand.brandName} onChange={(event) => setBrand({ ...brand, brandName: event.target.value })} /></label>
            <label>Logo text<input value={brand.logoText} onChange={(event) => setBrand({ ...brand, logoText: event.target.value })} /></label>
            <label>Primary color<input type="color" value={brand.primaryColor} onChange={(event) => setBrand({ ...brand, primaryColor: event.target.value })} /></label>
            <label>Accent color<input type="color" value={brand.secondaryColor} onChange={(event) => setBrand({ ...brand, secondaryColor: event.target.value })} /></label>
            <label>Offer text<input value={offerText} onChange={(event) => setOfferText(event.target.value)} /></label>
            <label>CTA<input value={brand.cta} onChange={(event) => setBrand({ ...brand, cta: event.target.value })} /></label>
          </div>

          <textarea value={campaignNote} onChange={(event) => setCampaignNote(event.target.value)} aria-label="Campaign notes" />

          <div className="actions">
            <button onClick={generateCopy} disabled={isGeneratingCopy}>{isGeneratingCopy ? "Writing..." : "Generate AI Copy"}</button>
            <button onClick={() => selectedProducts.forEach(generateCreative)} disabled={!selectedProducts.length}>Download Batch Images</button>
          </div>

          {copyIdeas && (
            <div className="copyBox">
              <h3>Ad Copy Ideas</h3>
              {Object.entries(copyIdeas).map(([group, values]) => (
                <div key={group}>
                  <strong>{group}</strong>
                  <ul>
                    {values.map((value) => <li key={value}>{value}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </section>

      <section className="previewBand">
        <div className="panelHeader">
          <h2>Selected Creative Queue</h2>
          <span>{selectedProducts.length} products ready for export</span>
        </div>
        <div className="creativeQueue">
          {selectedProducts.map((product) => (
            <article className="creativeCard" key={product.id}>
              <div className="mockCreative" style={{ borderColor: brand.primaryColor }}>
                <div className="mockTop" style={{ background: brand.primaryColor }}>{brand.logoText}</div>
                <img src={product.imageUrl} alt="" />
                <strong>{offerText}</strong>
                <span>{product.title}</span>
                <button style={{ background: brand.secondaryColor }}>{brand.cta}</button>
              </div>
              <button onClick={() => generateCreative(product)}>Download PNG</button>
            </article>
          ))}
        </div>
      </section>

      <section className="workspace analytics">
        <section className="panel">
          <h2>Manual Performance Entry</h2>
          <form action={addPerformanceRecord} className="formGrid">
            <label>Product<select name="productId">{products.map((product) => <option key={product.id} value={product.id}>{product.title}</option>)}</select></label>
            <label>Campaign<input name="campaignName" defaultValue="Manual Meta test" /></label>
            <label>Spend<input name="spend" type="number" defaultValue="1000" /></label>
            <label>Impressions<input name="impressions" type="number" defaultValue="10000" /></label>
            <label>Clicks<input name="clicks" type="number" defaultValue="250" /></label>
            <label>Purchases<input name="purchases" type="number" defaultValue="10" /></label>
            <label>Revenue<input name="revenue" type="number" defaultValue="25000" /></label>
            <button type="submit">Add Performance</button>
          </form>
        </section>

        <section className="panel">
          <h2>Template Insights</h2>
          <div className="insightList">
            {insights.map((insight) => (
              <article key={insight.templateId}>
                <strong>{creativeTemplates.find((template) => template.id === insight.templateId)?.name}</strong>
                <span>CTR {(insight.ctr * 100).toFixed(2)}% · CPC ₹{insight.cpc.toFixed(0)} · ROAS {insight.roas.toFixed(2)}</span>
                <p>{insight.recommendation}</p>
              </article>
            ))}
          </div>
        </section>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <article>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function slugify(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function csvCell(value: unknown) {
  return `"${String(value).replaceAll('"', '""')}"`;
}
