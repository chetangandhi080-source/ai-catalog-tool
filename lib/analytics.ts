import { creativeTemplates } from "@/lib/templates";
import type { PerformanceRecord, TemplateInsight } from "@/lib/types";

export function getTemplateInsights(records: PerformanceRecord[]): TemplateInsight[] {
  return creativeTemplates
    .map((template) => {
      const matching = records.filter((record) => record.templateId === template.id);
      const spend = sum(matching.map((record) => record.spend));
      const impressions = sum(matching.map((record) => record.impressions));
      const clicks = sum(matching.map((record) => record.clicks));
      const purchases = sum(matching.map((record) => record.purchases));
      const revenue = sum(matching.map((record) => record.revenue));
      const ctr = impressions > 0 ? clicks / impressions : 0;
      const cpc = clicks > 0 ? spend / clicks : 0;
      const cpa = purchases > 0 ? spend / purchases : null;
      const roas = spend > 0 ? revenue / spend : 0;

      return {
        templateId: template.id,
        spend,
        ctr,
        cpc,
        cpa,
        roas,
        recommendation: getRecommendation(template.name, ctr, cpa, roas, spend)
      };
    })
    .filter((insight) => insight.spend > 0)
    .sort((a, b) => b.roas - a.roas);
}

function sum(values: number[]) {
  return values.reduce((total, value) => total + value, 0);
}

function getRecommendation(templateName: string, ctr: number, cpa: number | null, roas: number, spend: number) {
  if (spend === 0) return `${templateName} needs data before judging.`;
  if (roas >= 4) return `${templateName} is a scaling candidate. Increase test budget carefully.`;
  if (ctr >= 0.025 && cpa !== null) return `${templateName} is getting attention. Improve offer or landing page next.`;
  if (ctr < 0.015) return `${templateName} has weak thumb-stop power. Refresh hook and frame contrast.`;
  return `${templateName} is acceptable but not a clear winner yet. Keep testing.`;
}
