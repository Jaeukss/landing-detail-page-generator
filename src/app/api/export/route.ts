import { NextResponse } from "next/server";
import { z } from "zod";
import { exportToHtml } from "@/lib/export/exportToHtml";
import { exportToPdf } from "@/lib/export/exportToPdf";
import { exportToPng } from "@/lib/export/exportToPng";
import {
  DetailPageSchema,
  type DetailPageJSON,
} from "@/lib/schemas/detailPage.schema";
import {
  LandingPageSchema,
  type LandingPageJSON,
} from "@/lib/schemas/landingPage.schema";

export const runtime = "nodejs";

const ExportRequestSchema = z
  .object({
    format: z.enum(["html", "png", "pdf"]).optional(),
    pageType: z.enum(["landing", "detail"]),
    page: z.unknown(),
    templateId: z.string().min(1).optional(),
  })
  .strict();

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as unknown;
    const urlFormat = new URL(request.url).searchParams.get("format");
    const input = ExportRequestSchema.parse({
      ...(typeof body === "object" && body !== null ? body : {}),
      ...(urlFormat ? { format: urlFormat } : {}),
    });
    const format = input.format ?? "html";
    const page = parsePage(input.pageType, input.page);

    if (format === "html") {
      const html = exportToHtml({
        pageType: input.pageType,
        page,
        templateId: input.templateId,
      } as ExportHtmlRouteInput);

      return new Response(html, {
        headers: {
          "content-type": "text/html; charset=utf-8",
        },
      });
    }

    if (format === "png") {
      return NextResponse.json(exportToPng(), { status: 501 });
    }

    return NextResponse.json(exportToPdf(), { status: 501 });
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

type ExportHtmlRouteInput =
  | {
      pageType: "landing";
      page: LandingPageJSON;
      templateId?: string;
    }
  | {
      pageType: "detail";
      page: DetailPageJSON;
      templateId?: string;
    };

function parsePage(
  pageType: "landing" | "detail",
  page: unknown,
): LandingPageJSON | DetailPageJSON {
  if (pageType === "landing") {
    return LandingPageSchema.parse(page);
  }

  return DetailPageSchema.parse(page);
}

function getErrorMessage(error: unknown): string {
  if (error instanceof z.ZodError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Unknown export error.";
}
