"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ImageUploader } from "@/components/form/ImageUploader";
import {
  RequirementForm,
  type RequirementFormValues,
} from "@/components/form/RequirementForm";
import { PagePreview } from "@/components/preview/PagePreview";
import type { DetailPageJSON } from "@/lib/schemas/detailPage.schema";
import type { GenerationInput } from "@/lib/schemas/generationInput.schema";
import type { LandingPageJSON } from "@/lib/schemas/landingPage.schema";

type RequestPageType = "landing" | "detail" | "both";

type GeneratePageRequest = Omit<GenerationInput, "pageType"> & {
  pageType: RequestPageType;
};

type GeneratePageResponse = {
  id: string;
  landing?: LandingPageJSON;
  detail?: DetailPageJSON;
  warnings: string[];
  tokenUsage?: unknown;
  error?: string;
};

const initialValues: RequirementFormValues = {
  pageType: "both",
  productName: "",
  productDescription: "",
  targetAudience: "",
  tone: "",
  primaryGoal: "information",
  requiredClaims: "",
  forbiddenClaims: "",
  ctaLabel: "",
  templateId: "",
};

export default function CreatePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [values, setValues] = useState<RequirementFormValues>(initialValues);
  const [result, setResult] = useState<GeneratePageResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [exporting, setExporting] = useState<"landing" | "detail" | null>(null);

  const selectedTemplateId = values.templateId || undefined;
  const hasResult = Boolean(result?.landing || result?.detail);
  const imageSummary = useMemo(() => summarizeFiles(files), [files]);

  async function handleSubmit() {
    setError(null);
    setResult(null);

    if (files.length === 0) {
      setError("Select at least one image.");
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = await buildGeneratePayload(values, files);
      const response = await fetch("/api/generate-page", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as GeneratePageResponse;

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to generate page.");
      }

      setResult(data);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unknown generation error.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleHtmlExport(
    pageType: "landing" | "detail",
    page: LandingPageJSON | DetailPageJSON,
  ) {
    setError(null);
    setExporting(pageType);

    try {
      const response = await fetch("/api/export?format=html", {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify({
          pageType,
          page,
          templateId: selectedTemplateId,
        }),
      });

      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        throw new Error(data.error ?? "Failed to export HTML.");
      }

      const html = await response.text();
      downloadHtml(`${pageType}-page.html`, html);
    } catch (exportError) {
      setError(
        exportError instanceof Error
          ? exportError.message
          : "Unknown export error.",
      );
    } finally {
      setExporting(null);
    }
  }

  return (
    <main className="min-h-screen bg-neutral-50 px-4 py-6 text-neutral-950 sm:px-6 sm:py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="flex flex-col gap-3 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-2">
            <p className="text-sm font-semibold text-emerald-700">Create</p>
            <h1 className="text-3xl font-semibold tracking-normal">
              Generate page preview
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-neutral-700">
              The request is sent to /api/generate-page using the strict
              GenerationInput schema. Template choice is used only for preview
              and HTML export.
            </p>
          </div>
          <Link
            className="inline-flex min-h-10 items-center justify-center rounded-md border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold hover:bg-neutral-100"
            href="/"
          >
            Back
          </Link>
        </header>

        <div className="grid gap-6 lg:grid-cols-[minmax(320px,420px)_1fr]">
          <section className="space-y-4">
            <ImageUploader files={files} onFilesChange={setFiles} />
            <RequirementForm
              isSubmitting={isSubmitting}
              onChange={setValues}
              onSubmit={handleSubmit}
              values={values}
            />
            <section className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
              <h2 className="font-semibold">Image upload limit</h2>
              <p>
                Current MVP sends data URLs and simple file metadata. It does
                not store files on a server.
              </p>
              {imageSummary ? <p className="mt-2">{imageSummary}</p> : null}
            </section>
          </section>

          <section className="space-y-4">
            <div className="rounded-md border border-neutral-200 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold">Preview</h2>
                  <p className="text-sm text-neutral-600">
                    Results render through the existing PagePreview component.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    className="min-h-10 rounded-md border border-neutral-300 px-3 py-2 text-sm font-semibold text-neutral-500"
                    disabled
                    type="button"
                  >
                    PNG placeholder
                  </button>
                  <button
                    className="min-h-10 rounded-md border border-neutral-300 px-3 py-2 text-sm font-semibold text-neutral-500"
                    disabled
                    type="button"
                  >
                    PDF placeholder
                  </button>
                </div>
              </div>

              {error ? (
                <p className="mt-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  {error}
                </p>
              ) : null}

              {isSubmitting ? (
                <p className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
                  Generating preview...
                </p>
              ) : null}

              {hasResult ? (
                <div className="mt-4 space-y-4">
                  <ExportControls
                    exporting={exporting}
                    onExport={handleHtmlExport}
                    result={result}
                  />
                  <PagePreview
                    detail={result?.detail}
                    landing={result?.landing}
                    templateId={selectedTemplateId}
                  />
                  {result?.warnings.length ? (
                    <section className="rounded-md border border-amber-200 bg-amber-50 p-4">
                      <h3 className="text-sm font-semibold text-amber-950">
                        Warnings
                      </h3>
                      <ul className="mt-2 grid gap-1 text-sm text-amber-900">
                        {result.warnings.map((warning) => (
                          <li key={warning}>{warning}</li>
                        ))}
                      </ul>
                    </section>
                  ) : null}
                </div>
              ) : (
                <p className="mt-4 rounded-md border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-600">
                  Generated landing or detail pages will appear here.
                </p>
              )}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function ExportControls({
  exporting,
  onExport,
  result,
}: {
  exporting: "landing" | "detail" | null;
  onExport: (
    pageType: "landing" | "detail",
    page: LandingPageJSON | DetailPageJSON,
  ) => void;
  result: GeneratePageResponse | null;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {result?.landing ? (
        <button
          className="min-h-10 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:bg-neutral-400"
          disabled={exporting !== null}
          onClick={() => onExport("landing", result.landing as LandingPageJSON)}
          type="button"
        >
          {exporting === "landing" ? "Exporting..." : "Export landing HTML"}
        </button>
      ) : null}
      {result?.detail ? (
        <button
          className="min-h-10 rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:bg-neutral-400"
          disabled={exporting !== null}
          onClick={() => onExport("detail", result.detail as DetailPageJSON)}
          type="button"
        >
          {exporting === "detail" ? "Exporting..." : "Export detail HTML"}
        </button>
      ) : null}
    </div>
  );
}

async function buildGeneratePayload(
  values: RequirementFormValues,
  files: File[],
): Promise<GeneratePageRequest> {
  const images = await Promise.all(
    files.map(async (file, index) => ({
      id: `${file.name}-${file.lastModified}-${index}`,
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      dataUrl: await fileToDataUrl(file),
    })),
  );
  const imageMetadataClaim = `Uploaded images: ${files.length}. ${files
    .map((file) => `${file.name} (${formatBytes(file.size)})`)
    .join(", ")}`;

  return {
    pageType: values.pageType,
    locale: "ko-KR",
    images,
    userRequirements: {
      productName: textOrUnknown(values.productName),
      productDescription: textOrUnknown(values.productDescription),
      targetAudience: textOrUnknown(values.targetAudience),
      tone: textOrUnknown(values.tone),
      primaryGoal: values.primaryGoal,
      requiredClaims: [...splitList(values.requiredClaims), imageMetadataClaim],
      forbiddenClaims: splitList(values.forbiddenClaims),
      ctaLabel: textOrUnknown(values.ctaLabel),
    },
    options: {},
  };
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

function textOrUnknown(value: string): string {
  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : "unknown";
}

function splitList(value: string): string[] {
  return value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function summarizeFiles(files: File[]): string {
  if (files.length === 0) {
    return "";
  }

  return `Selected ${files.length} image(s), total ${formatBytes(
    files.reduce((sum, file) => sum + file.size, 0),
  )}.`;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );
  const value = bytes / 1024 ** unitIndex;

  return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

function downloadHtml(fileName: string, html: string) {
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
