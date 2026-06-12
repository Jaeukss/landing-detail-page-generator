"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type ImageUploaderProps = {
  files: File[];
  onFilesChange: (files: File[]) => void;
};

type PreviewItem = {
  file: File;
  url: string;
};

export function ImageUploader({ files, onFilesChange }: ImageUploaderProps) {
  const [previews, setPreviews] = useState<PreviewItem[]>([]);

  useEffect(() => {
    const nextPreviews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));

    setPreviews(nextPreviews);

    return () => {
      nextPreviews.forEach((preview) => URL.revokeObjectURL(preview.url));
    };
  }, [files]);

  return (
    <section className="rounded-md border border-neutral-200 bg-white p-4">
      <div className="space-y-2">
        <h2 className="text-lg font-semibold">Images</h2>
        <p className="text-sm leading-6 text-neutral-600">
          Select one or more images. Files are previewed locally and are not
          stored by the MVP UI.
        </p>
      </div>

      <label className="mt-4 flex min-h-32 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-neutral-300 bg-neutral-50 px-4 py-6 text-center hover:bg-neutral-100">
        <span className="text-sm font-semibold text-neutral-900">
          Choose images
        </span>
        <span className="mt-1 text-xs text-neutral-500">
          Multiple files allowed
        </span>
        <input
          accept="image/*"
          className="sr-only"
          multiple
          onChange={(event) => {
            const selectedFiles = Array.from(event.target.files ?? []).filter(
              (file) => file.type.startsWith("image/"),
            );

            onFilesChange(selectedFiles);
          }}
          type="file"
        />
      </label>

      {previews.length > 0 ? (
        <div className="mt-4 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-semibold">
              Selected {previews.length} image(s)
            </p>
            <button
              className="min-h-9 rounded-md border border-neutral-300 bg-white px-3 py-1 text-sm font-semibold hover:bg-neutral-100"
              onClick={() => onFilesChange([])}
              type="button"
            >
              Clear
            </button>
          </div>
          <ul className="grid gap-3">
            {previews.map((preview) => (
              <li
                className="grid grid-cols-[72px_1fr] gap-3 rounded-md border border-neutral-200 p-2"
                key={`${preview.file.name}-${preview.file.lastModified}`}
              >
                {/* object-fit keeps thumbnails stable across product photo ratios. */}
                <Image
                  alt={preview.file.name}
                  className="h-[72px] w-[72px] rounded-md object-cover"
                  height={72}
                  src={preview.url}
                  unoptimized
                  width={72}
                />
                <div className="min-w-0 self-center">
                  <p className="break-words text-sm font-semibold">
                    {preview.file.name}
                  </p>
                  <p className="text-xs text-neutral-500">
                    {formatBytes(preview.file.size)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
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
