export type PdfExportPlaceholder = {
  format: "pdf";
  status: "not_implemented";
  placeholder: true;
  message: string;
};

export function exportToPdf(): PdfExportPlaceholder {
  return {
    format: "pdf",
    status: "not_implemented",
    placeholder: true,
    message: "PDF export is reserved for a later implementation.",
  };
}
