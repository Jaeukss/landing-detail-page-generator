"use client";

import { listTemplates } from "@/lib/templates/templateRegistry";

type RequestPageType = "landing" | "detail" | "both";
type PrimaryGoal =
  | "lead_capture"
  | "purchase"
  | "contact"
  | "information"
  | "unknown";

export type RequirementFormValues = {
  pageType: RequestPageType;
  productName: string;
  productDescription: string;
  targetAudience: string;
  tone: string;
  primaryGoal: PrimaryGoal;
  requiredClaims: string;
  forbiddenClaims: string;
  ctaLabel: string;
  templateId: string;
};

type RequirementFormProps = {
  values: RequirementFormValues;
  onChange: (values: RequirementFormValues) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
};

const primaryGoals: Array<{ value: PrimaryGoal; label: string }> = [
  { value: "information", label: "Information" },
  { value: "lead_capture", label: "Lead capture" },
  { value: "purchase", label: "Purchase" },
  { value: "contact", label: "Contact" },
  { value: "unknown", label: "Unknown" },
];

const templates = listTemplates();

export function RequirementForm({
  values,
  onChange,
  onSubmit,
  isSubmitting,
}: RequirementFormProps) {
  const templateOptions = templates.filter(
    (template) => values.pageType === "both" || template.pageType === values.pageType,
  );

  function updateField<K extends keyof RequirementFormValues>(
    field: K,
    value: RequirementFormValues[K],
  ) {
    onChange({
      ...values,
      [field]: value,
    });
  }

  return (
    <section className="rounded-md border border-neutral-200 bg-white p-4">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Requirements</h2>
        <p className="text-sm leading-6 text-neutral-600">
          Fields map to GenerationInput.userRequirements before the API request.
        </p>
      </div>

      <form
        className="mt-4 grid gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">
            Page type
            <select
              className="min-h-10 rounded-md border border-neutral-300 bg-white px-3 py-2 font-normal"
              onChange={(event) =>
                onChange({
                  ...values,
                  pageType: event.target.value as RequestPageType,
                  templateId: "",
                })
              }
              value={values.pageType}
            >
              <option value="landing">Landing</option>
              <option value="detail">Detail</option>
              <option value="both">Both</option>
            </select>
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Template
            <select
              className="min-h-10 rounded-md border border-neutral-300 bg-white px-3 py-2 font-normal"
              onChange={(event) => updateField("templateId", event.target.value)}
              value={values.templateId}
            >
              <option value="">Default by page type</option>
              {templateOptions.map((template) => (
                <option key={template.templateId} value={template.templateId}>
                  {template.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="grid gap-1 text-sm font-semibold">
          Product name
          <input
            className="min-h-10 rounded-md border border-neutral-300 px-3 py-2 font-normal"
            onChange={(event) => updateField("productName", event.target.value)}
            placeholder="unknown if blank"
            value={values.productName}
          />
        </label>

        <label className="grid gap-1 text-sm font-semibold">
          Product description and purpose
          <textarea
            className="min-h-24 rounded-md border border-neutral-300 px-3 py-2 font-normal"
            onChange={(event) =>
              updateField("productDescription", event.target.value)
            }
            placeholder="What should this page communicate?"
            value={values.productDescription}
          />
        </label>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold">
            Target customer
            <input
              className="min-h-10 rounded-md border border-neutral-300 px-3 py-2 font-normal"
              onChange={(event) =>
                updateField("targetAudience", event.target.value)
              }
              placeholder="unknown if blank"
              value={values.targetAudience}
            />
          </label>

          <label className="grid gap-1 text-sm font-semibold">
            Tone and manner
            <input
              className="min-h-10 rounded-md border border-neutral-300 px-3 py-2 font-normal"
              onChange={(event) => updateField("tone", event.target.value)}
              placeholder="plain, premium, friendly"
              value={values.tone}
            />
          </label>
        </div>

        <label className="grid gap-1 text-sm font-semibold">
          Primary goal
          <select
            className="min-h-10 rounded-md border border-neutral-300 bg-white px-3 py-2 font-normal"
            onChange={(event) =>
              updateField("primaryGoal", event.target.value as PrimaryGoal)
            }
            value={values.primaryGoal}
          >
            {primaryGoals.map((goal) => (
              <option key={goal.value} value={goal.value}>
                {goal.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1 text-sm font-semibold">
          Key points and required phrases
          <textarea
            className="min-h-24 rounded-md border border-neutral-300 px-3 py-2 font-normal"
            onChange={(event) => updateField("requiredClaims", event.target.value)}
            placeholder="One item per line, or comma separated"
            value={values.requiredClaims}
          />
        </label>

        <label className="grid gap-1 text-sm font-semibold">
          Banned phrases
          <textarea
            className="min-h-20 rounded-md border border-neutral-300 px-3 py-2 font-normal"
            onChange={(event) => updateField("forbiddenClaims", event.target.value)}
            placeholder="One item per line, or comma separated"
            value={values.forbiddenClaims}
          />
        </label>

        <label className="grid gap-1 text-sm font-semibold">
          CTA label
          <input
            className="min-h-10 rounded-md border border-neutral-300 px-3 py-2 font-normal"
            onChange={(event) => updateField("ctaLabel", event.target.value)}
            placeholder="unknown if blank"
            value={values.ctaLabel}
          />
        </label>

        <button
          className="min-h-11 rounded-md bg-neutral-950 px-5 py-2 text-sm font-semibold text-white hover:bg-neutral-800 disabled:bg-neutral-400"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? "Generating..." : "Generate"}
        </button>
      </form>
    </section>
  );
}
