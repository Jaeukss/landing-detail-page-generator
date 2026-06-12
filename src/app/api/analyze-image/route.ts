import { NextResponse } from "next/server";
import { z } from "zod";
import { createAIProvider } from "@/lib/ai/providerFactory";
import { validateGeneratedJson } from "@/lib/guards/validateGeneratedJson";
import { AnalyzeImageInputSchema } from "@/lib/schemas/generationInput.schema";
import { ImageAnalysisSchema } from "@/lib/schemas/imageAnalysis.schema";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const input = AnalyzeImageInputSchema.parse(body);
    const provider = createAIProvider();
    const analysis = validateGeneratedJson(
      ImageAnalysisSchema,
      await provider.analyzeImage(input),
    );

    return NextResponse.json({
      analysis,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: getErrorMessage(error),
      },
      {
        status: error instanceof z.ZodError ? 400 : 500,
      },
    );
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown analyze-image error.";
}
