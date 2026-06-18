import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { getTemplate } from "@/lib/templates";
import type { CreativeRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as CreativeRequest;
  const template = getTemplate(body.templateId);

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      source: "fallback",
      ideas: fallbackIdeas(body, template.name)
    });
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const completion = await client.chat.completions.create({
    model: "gpt-4.1-mini",
    messages: [
      {
        role: "system",
        content: "You write concise Meta ad copy for ecommerce catalog ads. Return JSON only."
      },
      {
        role: "user",
        content: JSON.stringify({
          product: body.product.title,
          price: body.product.price,
          compareAtPrice: body.product.compareAtPrice,
          template: template.name,
          offer: body.offerText,
          brand: body.brand.brandName,
          requestedFormat: {
            hooks: "array of 3 short hooks",
            headlines: "array of 3 headlines under 40 characters",
            primaryText: "array of 3 primary text options under 125 characters"
          }
        })
      }
    ],
    response_format: { type: "json_object" }
  });

  const content = completion.choices[0]?.message.content;
  return NextResponse.json({
    source: "openai",
    ideas: content ? JSON.parse(content) : fallbackIdeas(body, template.name)
  });
}

function fallbackIdeas(body: CreativeRequest, templateName: string) {
  return {
    hooks: [
      `${body.offerText} on ${body.product.title}`,
      `Upgrade your cart with ${body.product.title}`,
      `${templateName} pick for this week's test`
    ],
    headlines: [
      body.offerText,
      "Shop The Drop",
      "Limited Stock"
    ],
    primaryText: [
      `${body.product.title} is ready for your next campaign. Test this frame against your plain catalog ad.`,
      `Give shoppers a clearer reason to click with ${body.offerText}.`,
      `Use this creative for a fast Meta catalog test and track CTR, CPA, and ROAS.`
    ]
  };
}
