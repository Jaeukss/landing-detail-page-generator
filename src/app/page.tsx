import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-neutral-50 px-6 py-10 text-neutral-950">
      <section className="mx-auto flex max-w-4xl flex-col gap-8">
        <div className="space-y-4">
          <p className="text-sm font-semibold text-emerald-700">MVP generator</p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-normal">
            Landing and detail page generator
          </h1>
          <p className="max-w-2xl text-base leading-7 text-neutral-700">
            Upload product images, enter requirements, and generate structured
            landing or detail page previews through the existing API pipeline.
          </p>
          <Link
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-neutral-950 px-5 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
            href="/create"
          >
            Create page
          </Link>
        </div>

        <section className="grid gap-3 rounded-md border border-neutral-200 bg-white p-5">
          <h2 className="text-lg font-semibold">Current MVP limits</h2>
          <ul className="grid gap-2 text-sm leading-6 text-neutral-700">
            <li>Generation uses MockProvider by default for local development.</li>
            <li>
              Pixel-level image analysis depends on a real AI provider
              connection in a later step.
            </li>
            <li>PNG and PDF export remain placeholder-only.</li>
          </ul>
        </section>
      </section>
    </main>
  );
}
