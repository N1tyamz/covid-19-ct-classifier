import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { CtClassifierDemo } from '@/components/demo/ct-classifier-demo'
import { CLASS_DISPLAY_ORDER, CLASS_INFO } from '@/lib/classes'
import { SITE_NAME } from '@/lib/site'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: { absolute: SITE_NAME },
}

const HERO_STATS = [
  { value: '99.76%', label: 'test accuracy' },
  { value: '2,956', label: 'held-out test slices' },
  { value: '4.2M', label: 'trainable parameters' },
]

const CAVEATS = [
  {
    title: 'Split per slice, not per patient',
    body: 'Slices from the same person can land in both training and test, so the test score is likely optimistic for new patients.',
  },
  {
    title: 'Two hospitals in Wuhan',
    body: 'Every scan comes from the iCTCF cohort. Images from other scanners or hospitals look different and were never seen.',
  },
  {
    title: 'One slice is not a diagnosis',
    body: 'The model judges a single slice in isolation. A real reading uses the whole scan, symptoms and lab results.',
  },
]

export default function HomePage() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:pt-16">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              MobileNetV3-Large · ONNX in the browser
            </p>
            <h1 className="mt-4 text-4xl font-medium leading-[1.08] tracking-tight text-balance sm:text-5xl">
              COVID-19 CT Scan Classifier
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg">
              Drop one axial chest CT slice and a compact network sorts it into
              normal, COVID-19 positive or non-informative, then shows how sure
              it was. The model runs inside this page; your image is never
              uploaded.
            </p>

            <div className="mt-8 grid max-w-md grid-cols-3 gap-px overflow-hidden rounded-xl border border-border bg-border">
              {HERO_STATS.map((stat) => (
                <div key={stat.label} className="bg-background px-4 py-3.5">
                  <p className="font-mono text-lg tracking-tight text-foreground">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            <nav
              aria-label="Learn more"
              className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm"
            >
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-1 font-medium text-primary underline-offset-4 hover:underline"
              >
                How it works
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
              <Link
                href="/results"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Results
              </Link>
              <Link
                href="/limitations"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Limitations
              </Link>
            </nav>
          </div>

          <div className="lg:col-span-7">
            <CtClassifierDemo />
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              The three answers
            </p>
            <h2 className="mt-3 text-2xl font-medium tracking-tight text-balance sm:text-3xl">
              Normal, positive, or not enough lung to judge
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">
              Many slices in a chest CT sit above or below the lungs. The
              non-informative class lets the model say something is not usable
              instead of forcing it into normal or positive.
            </p>
          </div>

          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {CLASS_DISPLAY_ORDER.map((code) => {
              const info = CLASS_INFO[code]
              return (
                <li
                  key={code}
                  className="flex flex-col rounded-xl border border-border bg-background p-5 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className={cn('h-1 w-10 rounded-full', info.bar)}
                    />
                    <span className="font-mono text-xs text-muted-foreground">
                      {code}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-medium tracking-tight">
                    {info.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {info.description}
                  </p>
                  <p className="mt-5 border-t border-border pt-3 font-mono text-xs text-muted-foreground">
                    {info.count.toLocaleString('en-US')} slices in the dataset
                  </p>
                </li>
              )
            })}
          </ul>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="lg:col-span-4">
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
              The data
            </p>
            <h2 className="mt-3 text-2xl font-medium tracking-tight text-balance sm:text-3xl">
              19,685 labelled slices from two hospitals in Wuhan
            </h2>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground text-pretty">
              The images come from the iCTCF resource, labelled slice by slice
              by radiologists and published on Kaggle under CC BY 4.0. The model
              was trained on 13,778 of them and tested on 2,956 it never saw.
            </p>
            <Link
              href="/results"
              className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
            >
              Results and verification
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
          <figure className="lg:col-span-8">
            <div className="overflow-hidden rounded-xl border border-border bg-white">
              <Image
                src="/images/ct-examples.png"
                alt="Twelve chest CT slices from the dataset: four normal slices on the top row, four COVID-19 positive slices in the middle row and four non-informative slices on the bottom row."
                width={1100}
                height={902}
                sizes="(min-width: 1024px) 720px, 100vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Four slices per class from the dataset, prepared by the original
              project (CC BY 4.0).
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-20">
          <div className="rounded-2xl border border-border bg-background p-6 sm:p-10">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-primary">
                  Read this first
                </p>
                <h2 className="mt-3 text-2xl font-medium tracking-tight text-balance sm:text-3xl">
                  What this demo cannot tell you
                </h2>
              </div>
              <Link
                href="/limitations"
                className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                All limitations
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-3">
              {CAVEATS.map((caveat) => (
                <li key={caveat.title}>
                  <h3 className="text-sm font-medium">{caveat.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {caveat.body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  )
}
