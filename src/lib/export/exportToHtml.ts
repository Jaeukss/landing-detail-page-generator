import { getTemplateForPage } from "@/lib/templates/templateRegistry";
import type { DetailPageJSON } from "@/lib/schemas/detailPage.schema";
import type { LandingPageJSON } from "@/lib/schemas/landingPage.schema";

type ExportToHtmlInput =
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

export function exportToHtml(input: ExportToHtmlInput): string {
  const template = getTemplateForPage(input.pageType, input.templateId);
  const title = claimText(input.page.metadata.title);
  const description = claimText(input.page.metadata.description);
  const sections =
    input.pageType === "landing"
      ? renderLandingSections(input.page)
      : renderDetailSections(input.page);

  return `<!doctype html>
<html lang="${escapeAttribute(input.page.locale)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeAttribute(description)}">
  <style>
    :root { color-scheme: light; font-family: Arial, sans-serif; }
    * { box-sizing: border-box; }
    body { margin: 0; background: #f7f7f5; color: #171717; }
    main { width: min(100%, 1080px); margin: 0 auto; padding: 24px 16px; }
    section, header, .unknowns { border: 1px solid #dedbd2; border-radius: 8px; background: #fff; padding: 24px; margin-bottom: 18px; }
    h1, h2, h3, p { overflow-wrap: anywhere; }
    h1 { margin: 0 0 12px; font-size: clamp(32px, 6vw, 56px); line-height: 1.05; }
    h2 { margin: 0 0 14px; font-size: 26px; line-height: 1.2; }
    h3 { margin: 0 0 8px; font-size: 18px; }
    p { margin: 0; line-height: 1.65; color: #44403c; }
    ul, ol, dl { margin: 0; padding: 0; }
    li { list-style: none; }
    .grid { display: grid; gap: 14px; }
    .two { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
    .card { border: 1px solid #e7e5df; border-radius: 8px; background: #fafaf8; padding: 16px; }
    .cta { display: inline-flex; min-height: 44px; align-items: center; justify-content: center; border-radius: 8px; background: #047857; color: #fff; padding: 10px 18px; text-decoration: none; font-weight: 700; }
    .cta-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 22px; }
    .secondary { border: 1px solid #d6d3ca; background: #fff; color: #171717; }
    .spec-row { display: grid; grid-template-columns: minmax(120px, 220px) 1fr; gap: 12px; border-top: 1px solid #e7e5df; padding: 12px 0; }
    .spec-row:first-child { border-top: 0; }
    .label { font-weight: 700; color: #57534e; }
    .notice { border-color: #fbbf24; background: #fffbeb; }
    .final { background: #171717; color: #fff; }
    .final p { color: #f5f5f4; }
    .template { color: #047857; font-size: 12px; font-weight: 700; letter-spacing: 0; text-transform: uppercase; }
    @media (max-width: 640px) {
      main { padding: 14px 10px; }
      section, header, .unknowns { padding: 18px; }
      .spec-row { grid-template-columns: 1fr; }
      .cta { width: 100%; }
    }
  </style>
</head>
<body>
  <main data-template="${escapeAttribute(template.templateId)}">
    <header>
      <div class="template">${escapeHtml(template.name)}</div>
      <h1>${escapeHtml(title)}</h1>
      <p>${escapeHtml(description)}</p>
    </header>
    ${sections}
    ${renderUnknowns(input.page.unknowns)}
  </main>
</body>
</html>`;
}

function renderLandingSections(page: LandingPageJSON): string {
  return page.sections
    .map((section) => {
      switch (section.type) {
        case "hero":
          return `<section>
  <h1>${escapeHtml(claimText(section.headline))}</h1>
  <p>${escapeHtml(claimText(section.subheadline))}</p>
  <div class="cta-row">
    <a class="cta" href="${escapeAttribute(safeHref(section.primaryCta.href))}">${escapeHtml(section.primaryCta.label)}</a>
    ${
      section.secondaryCta
        ? `<a class="cta secondary" href="${escapeAttribute(safeHref(section.secondaryCta.href))}">${escapeHtml(section.secondaryCta.label)}</a>`
        : ""
    }
  </div>
</section>`;
        case "benefits":
          return `<section>
  <h2>${escapeHtml(claimText(section.title))}</h2>
  <div class="grid two">
    ${section.items
      .map(
        (item) => `<article class="card">
      <h3>${escapeHtml(claimText(item.title))}</h3>
      <p>${escapeHtml(claimText(item.description))}</p>
    </article>`,
      )
      .join("")}
  </div>
</section>`;
        case "features":
          return renderListSection(claimText(section.title), section.items.map(claimText));
        case "proof":
          return renderListSection(claimText(section.title), section.items.map(claimText));
        case "faq":
          return renderFaq(section.items);
        case "final_cta":
          return `<section class="final">
  <h2>${escapeHtml(claimText(section.headline))}</h2>
  <div class="cta-row">
    <a class="cta" href="${escapeAttribute(safeHref(section.cta.href))}">${escapeHtml(section.cta.label)}</a>
  </div>
</section>`;
      }
    })
    .join("");
}

function renderDetailSections(page: DetailPageJSON): string {
  return page.sections
    .map((section) => {
      switch (section.type) {
        case "overview":
          return `<section>
  <h2>${escapeHtml(claimText(section.title))}</h2>
  <p>${escapeHtml(claimText(section.summary))}</p>
</section>`;
        case "key_facts":
          return renderListSection("Key facts", section.items.map(claimText));
        case "specifications":
          return `<section>
  <h2>Specifications</h2>
  <dl>
    ${section.items
      .map(
        (item) => `<div class="spec-row">
      <dt class="label">${escapeHtml(claimText(item.label))}</dt>
      <dd>${escapeHtml(claimText(item.value))}</dd>
    </div>`,
      )
      .join("")}
  </dl>
</section>`;
        case "usage":
          return renderListSection(claimText(section.title), section.steps.map(claimText));
        case "notice":
          return renderListSection("Notice", section.items.map(claimText), "notice");
        case "faq":
          return renderFaq(section.items);
      }
    })
    .join("");
}

function renderListSection(
  title: string,
  items: string[],
  className = "",
): string {
  return `<section class="${escapeAttribute(className)}">
  <h2>${escapeHtml(title)}</h2>
  <ul class="grid two">
    ${items
      .map((item) => `<li class="card">${escapeHtml(item)}</li>`)
      .join("")}
  </ul>
</section>`;
}

function renderFaq(
  items: Array<{
    question: { text: string };
    answer: { text: string };
  }>,
): string {
  return `<section>
  <h2>FAQ</h2>
  <div class="grid">
    ${items
      .map(
        (item) => `<article class="card">
      <h3>${escapeHtml(claimText(item.question))}</h3>
      <p>${escapeHtml(claimText(item.answer))}</p>
    </article>`,
      )
      .join("")}
  </div>
</section>`;
}

function renderUnknowns(unknowns: string[]): string {
  if (unknowns.length === 0) {
    return "";
  }

  return `<section class="unknowns notice">
  <h2>Unknowns</h2>
  <ul class="grid">
    ${unknowns.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
  </ul>
</section>`;
}

function claimText(claim: { text: string }): string {
  return claim.text;
}

function safeHref(href: string): string {
  const value = href.trim();

  if (
    value.length === 0 ||
    value === "unknown" ||
    (!value.startsWith("#") &&
      !value.startsWith("/") &&
      !/^https?:\/\//i.test(value) &&
      !/^mailto:/i.test(value) &&
      !/^tel:/i.test(value))
  ) {
    return "#";
  }

  return value;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeAttribute(value: string): string {
  return escapeHtml(value);
}
