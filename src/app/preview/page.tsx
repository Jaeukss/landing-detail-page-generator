import Link from "next/link";

export default function PreviewPage() {
  return (
    <main className="min-h-screen bg-neutral-50 px-6 py-10 text-neutral-950">
      <section className="mx-auto max-w-3xl space-y-5 rounded-md border border-neutral-200 bg-white p-6">
        <p className="text-sm font-semibold text-emerald-700">Preview</p>
        <h1 className="text-3xl font-semibold tracking-normal">
          Preview requires a generated result
        </h1>
        <p className="text-sm leading-6 text-neutral-700">
          Direct preview URLs are reserved for a later generation-id based flow.
          For now, create a result and review it inside the create page.
        </p>
        <Link
          className="inline-flex min-h-10 items-center justify-center rounded-md bg-neutral-950 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
          href="/create"
        >
          Go to create
        </Link>
      </section>
    </main>
  );
}
