export type PngExportPlaceholder = {
  format: "png";
  status: "not_implemented";
  placeholder: true;
  message: string;
};

export function exportToPng(): PngExportPlaceholder {
  return {
    format: "png",
    status: "not_implemented",
    placeholder: true,
    message: "PNG export is reserved for a later implementation.",
  };
}
