import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { PageIntro } from '@/components/page-intro'

export const metadata: Metadata = {
  title: 'Limitations',
  description:
    'Why the 99.76% test accuracy is likely optimistic: the split is per slice rather than per patient, all scans come from two hospitals in Wuhan, and the model judges single slices.',
}

const LIMITATIONS = [
  {
    title: 'The split is per slice, not per patient',
    paragraphs: [
      'A chest CT produces dozens of slices per patient, and neighbouring slices look almost identical. This dataset shuffles slices, so slices from the same person can end up in both the training and the test set.',
      'A test slice can then be recognised from a near-copy the model saw during training. That makes the 99.76% test accuracy likely optimistic for scans from patients the model has never met. Splitting by patient would be the fairer test.',
    ],
  },
  {
    title: 'All scans come from two hospitals in Wuhan',
    paragraphs: [
      'The slices were collected at Union Hospital and Liyuan Hospital, and labelled by their radiologists. Scanners, reconstruction settings and patient populations elsewhere are different.',
      'The model has never seen images from other hospitals or machines, so its accuracy there is unknown.',
    ],
  },
  {
    title: 'A single slice is not a diagnosis',
    paragraphs: [
      'The model looks at one 224 × 224 crop at a time. It sees nothing of the rest of the scan, the patient’s history, symptoms or lab tests, and it cannot explain its answer.',
      'Reading a chest CT is a job for a radiologist with the whole study and the clinical picture in front of them.',
    ],
  },
]

const IMPROVEMENTS = [
  'Split the data by patient, so every scan in the test set comes from someone the model never trained on.',
  'Validate on scans from other hospitals and scanners before quoting a number.',
  'Report per-class precision and recall with a confusion matrix, not a single accuracy.',
  'Check calibration, because a confident probability can still be wrong.',
]

export default function LimitationsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Limitations"
        title="Read the accuracy with care"
        lede="This is a learning project built from one public dataset. Three limits matter more than the headline number."
      />

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
        <div className="grid gap-4 lg:grid-cols-3">
          {LIMITATIONS.map((limitation) => (
            <section
              key={limitation.title}
              className="rounded-xl border border-border bg-card p-5 sm:p-6"
            >
              <h2 className="text-lg font-medium tracking-tight text-balance">
                {limitation.title}
              </h2>
              <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground">
                {limitation.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-12 grid gap-6 border-t border-border pt-10 sm:mt-16 sm:pt-12 lg:grid-cols-12 lg:gap-12">
          <h2 className="text-xl font-medium tracking-tight text-balance sm:text-2xl lg:col-span-4">
            What would make it stronger
          </h2>
          <ul className="space-y-3 lg:col-span-8">
            {IMPROVEMENTS.map((item) => (
              <li
                key={item}
                className="flex gap-3 text-base leading-relaxed text-muted-foreground"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 rounded-2xl border border-border bg-card p-6 sm:mt-16 sm:p-8">
          <h2 className="text-xl font-medium tracking-tight text-balance sm:text-2xl">
            Not a medical device
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            This site exists to show how an image classifier is trained,
            exported and run in a browser. It is not a diagnostic tool, and
            nothing here should inform decisions about anyone&apos;s health.
          </p>
        </section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-8 mt-12 sm:mt-16">
          <Link
            href="/credits"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Credits and licences
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
          <Link
            href="/"
            className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Back to the demo
          </Link>
        </div>
      </div>
    </>
  )
}
