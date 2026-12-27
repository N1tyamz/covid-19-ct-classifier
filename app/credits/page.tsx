import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { PageIntro } from '@/components/page-intro'
import { CREDITS, DISCLAIMER } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Credits',
  description:
    'Credits, sources and licences for the COVID-19 CT Scan Classifier: the original model and training code, the Kaggle dataset, the iCTCF source images and the MobileNetV3 paper.',
}

const ALSO_USED = [
  {
    label: 'In-browser inference',
    text: 'ONNX Runtime Web by Microsoft, MIT licence',
    href: 'https://github.com/microsoft/onnxruntime',
  },
  {
    label: 'Example slices',
    text: 'nCT998.jpg, pCT3824.jpg and NiCT3205.jpg from the dataset above, shown under CC BY 4.0',
    href: 'https://www.kaggle.com/datasets/azaemon/preprocessed-ct-scans-for-covid19',
  },
  {
    label: 'Figures',
    text: 'The example grid, training curves and MobileNetV3 diagram were prepared by the original project',
    href: 'https://github.com/chrispathway/covid-ct-classifier',
  },
  {
    label: 'Typefaces',
    text: 'IBM Plex Sans and IBM Plex Mono, SIL Open Font License',
    href: 'https://www.ibm.com/plex/',
  },
]

function CreditList({
  items,
}: {
  items: { label: string; text: string; href?: string }[]
}) {
  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {items.map((item) => (
        <li
          key={item.label}
          className="flex flex-col gap-1.5 px-5 py-5 sm:flex-row sm:items-baseline sm:gap-8 sm:px-6"
        >
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground sm:w-56 sm:shrink-0">
            {item.label}
          </p>
          <div className="min-w-0 text-base leading-relaxed text-foreground">
            {item.href ? (
              <a
                href={item.href}
                target="_blank"
                rel="noreferrer"
                className="inline rounded-sm font-medium text-primary underline decoration-primary/40 underline-offset-4 outline-none transition-colors hover:decoration-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                {item.text}
                <ArrowUpRight
                  className="ml-1 inline size-3.5 -translate-y-px"
                  aria-hidden="true"
                />
              </a>
            ) : (
              item.text
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}

export default function CreditsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Credits"
        title="Built on open work"
        lede="The model, the data and the architecture come from other people’s work. Here is what this demo uses, who made it and how it is licensed."
      />

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
        <CreditList items={CREDITS} />

        <section className="mt-12 sm:mt-16">
          <h2 className="text-xl font-medium tracking-tight sm:text-2xl">
            Also used
          </h2>
          <div className="mt-5">
            <CreditList items={ALSO_USED} />
          </div>
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-card p-6 sm:mt-16 sm:p-8">
          <h2 className="text-lg font-medium tracking-tight">Licences</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            The dataset is shared under the Creative Commons Attribution 4.0
            International licence, which requires credit to the dataset author
            and a link to the licence. The original model and training code are
            published on GitHub by their author. This web app was written by
            Nityam Jain as a learning project.
          </p>
          <p className="mt-4 font-mono text-xs leading-relaxed text-muted-foreground">
            {DISCLAIMER}
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-8 mt-12 sm:mt-16">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Try the demo
          </Link>
          <Link
            href="/how-it-works"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            How it works
          </Link>
        </div>
      </div>
    </>
  )
}
