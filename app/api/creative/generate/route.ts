import { NextRequest, NextResponse } from "next/server";
import { generateCreativePng } from "@/lib/creative";
import type { CreativeRequest } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreativeRequest;
    const png = await generateCreativePng(body);

    return new NextResponse(png, {
      headers: {
        "Content-Type": "image/png",
        "Content-Disposition": `attachment; filename="${body.product.id}-${body.templateId}.png"`
      }
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to generate creative"
      },
      { status: 500 }
    );
  }
}
