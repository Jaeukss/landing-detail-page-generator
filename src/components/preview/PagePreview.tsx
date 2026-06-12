"use client";

import { useState } from "react";
import { DetailRenderer } from "@/components/preview/DetailRenderer";
import { LandingRenderer } from "@/components/preview/LandingRenderer";
import type { DetailPageJSON } from "@/lib/schemas/detailPage.schema";
import type { LandingPageJSON } from "@/lib/schemas/landingPage.schema";

type PreviewTab = "landing" | "detail" | "json";

type PagePreviewProps = {
  landing?: LandingPageJSON | null;
  detail?: DetailPageJSON | null;
  templateId?: string;
  defaultTab?: PreviewTab;
  showJson?: boolean;
};

export function PagePreview({
  landing,
  detail,
  templateId,
  defaultTab = "landing",
  showJson = true,
}: PagePreviewProps) {
  const hasData = Boolean(landing || detail);
  const availableTabs = buildTabs({ landing, detail, showJson });
  const initialTab = availableTabs.some((tab) => tab.id === defaultTab)
    ? defaultTab
    : availableTabs[0]?.id ?? "json";
  const [activeTab, setActiveTab] = useState<PreviewTab>(initialTab);
  const selectedTab = availableTabs.some((tab) => tab.id === activeTab)
    ? activeTab
    : initialTab;

  return (
    <section className="w-full space-y-4">
      <div className="flex flex-wrap gap-2">
        {availableTabs.map((tab) => (
          <button
            className={`min-h-10 rounded-md border px-4 py-2 text-sm font-semibold ${
              selectedTab === tab.id
                ? "border-neutral-950 bg-neutral-950 text-white"
                : "border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100"
            }`}
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            type="button"
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="min-h-[360px] rounded-md border border-neutral-200 bg-neutral-50 p-3 sm:p-4">
        {selectedTab === "landing" && landing ? (
          <LandingRenderer page={landing} templateId={templateId} />
        ) : null}
        {selectedTab === "detail" && detail ? (
          <DetailRenderer page={detail} templateId={templateId} />
        ) : null}
        {selectedTab === "json" && hasData ? (
          <pre className="max-h-[640px] overflow-auto rounded-md bg-neutral-950 p-4 text-xs leading-5 text-neutral-100">
            {JSON.stringify({ landing, detail }, null, 2)}
          </pre>
        ) : null}
        {!hasData ? (
          <p className="text-sm text-neutral-600">No preview data.</p>
        ) : null}
      </div>
    </section>
  );
}

function buildTabs({
  landing,
  detail,
  showJson,
}: {
  landing?: LandingPageJSON | null;
  detail?: DetailPageJSON | null;
  showJson: boolean;
}) {
  const tabs: Array<{ id: PreviewTab; label: string }> = [];

  if (landing) {
    tabs.push({ id: "landing", label: "Landing" });
  }

  if (detail) {
    tabs.push({ id: "detail", label: "Detail" });
  }

  if (showJson && (landing || detail)) {
    tabs.push({ id: "json", label: "JSON" });
  }

  return tabs;
}
