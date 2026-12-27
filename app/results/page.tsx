import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

import { PageIntro } from '@/components/page-intro'
import { CLASS_INFO, type ClassCode } from '@/lib/classes'
import { SPLIT_RESULTS } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Results',
  description:
    'Accuracy on the train, validation and test splits of the CT slice classifier: 98.70%, 99.25% and 99.76% — plus a verification that the exported ONNX model reproduces the notebook in PyTorch and in the browser.',
}

const DATASET_ROWS: { code: ClassCode; description: string; slices: string }[] = [
  { code: 'nCT', description: 'Normal', slices: '9,979' },
  { code: 'pCT', description: 'COVID-19 positive', slices: '4,001' },
  { code: 'NiCT', description: 'Non-informative', slices: '5,705' },
]

const BROWSER_CHECK: {
  file: string
  truth: ClassCode
  reference: string
  referencePct: string
  browser: string
  browserPct: string
}[] = [
  {
    file: 'nCT998.jpg',
    truth: 'nCT',
    reference: 'Normal',
    referencePct: '100.0',
    browser: 'Normal',
    browserPct: '100.0',
  },
  {
    file: 'pCT3824.jpg',
    truth: 'pCT',
    reference: 'COVID-19 positive',
    referencePct: '100.0',
    browser: 'COVID-19 positive',
    browserPct: '100.0',
  },
  {
    file: 'NiCT3205.jpg',
    truth: 'NiCT',
    reference: 'Non-informative',
    referencePct: '100.0',
    browser: 'Non-informative',
    browserPct: '100.0',
  },
  {
    file: 'nCT9008.jpg',
    truth: 'nCT',
    reference: 'Normal',
    referencePct: '94.9',
    browser: 'Normal',
    browserPct: '95.0',
  },
  {
    file: 'pCT2189.jpg',
    truth: 'pCT',
    reference: 'COVID-19 positive',
    referencePct: '92.4',
    browser: 'COVID-19 positive',
    browserPct: '92.4',
  },
  {
    file: 'NiCT4316.jpg',
    truth: 'NiCT',
    reference: 'Non-informative',
    referencePct: '94.8',
    browser: 'Non-informative',
    browserPct: '94.8',
  },
  {
    file: 'nCT1781.jpg',
    truth: 'nCT',
    reference: 'Non-informative',
    referencePct: '78.5',
    browser: 'Non-informative',
    browserPct: '78.5',
  },
  {
    file: 'NiCT5458.jpg',
    truth: 'NiCT',
    reference: 'Normal',
    referencePct: '92.7',
    browser: 'Normal',
    browserPct: '92.8',
  },
  {
    file: 'pCT3260.jpg',
    truth: 'pCT',
    reference: 'Non-informative',
    referencePct: '88.6',
    browser: 'Non-informative',
    browserPct: '88.6',
  },
]

function Section({
  heading,
  children,
}: {
  heading: string
  children: React.ReactNode
}) {
  return (
    <section className="border-t border-border">
      <div className="grid gap-6 py-12 sm:py-16 lg:grid-cols-12 lg:gap-12">
        <h2 className="text-xl font-medium tracking-tight text-balance sm:text-2xl lg:col-span-4">
          {heading}
        </h2>
        <div className="min-w-0 space-y-5 text-base leading-relaxed text-muted-foreground lg:col-span-8">
          {children}
        </div>
      </div>
    </section>
  )
}

function Code({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground">
      {children}
    </code>
  )
}

const HEAD_CELL =
  'px-4 py-3 font-mono text-xs font-normal uppercase tracking-[0.12em] text-muted-foreground sm:px-5'
const CELL = 'px-4 py-3 sm:px-5'

export default function ResultsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Results"
        title="99.76% on 2,956 held-out slices"
        lede="Accuracy and loss on all three splits, the dataset behind them, and a check that the exported ONNX model reproduces the notebook — in PyTorch and in this browser."
      />

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
        <Section heading="Accuracy by split">
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[30rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className={HEAD_CELL}>
                    Split
                  </th>
                  <th scope="col" className={`${HEAD_CELL} text-right`}>
                    Slices
                  </th>
                  <th scope="col" className={`${HEAD_CELL} text-right`}>
                    Accuracy
                  </th>
                  <th scope="col" className={`${HEAD_CELL} text-right`}>
                    Loss
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SPLIT_RESULTS.map((row) => {
                  const isTest = row.split === 'Test'
                  return (
                    <tr key={row.split} className={isTest ? 'bg-secondary/70' : undefined}>
                      <th
                        scope="row"
                        className={`${CELL} text-left font-medium text-foreground`}
                      >
                        {row.split}
                      </th>
                      <td
                        className={`${CELL} text-right font-mono tabular-nums text-muted-foreground`}
                      >
                        {row.slices}
                      </td>
                      <td
                        className={`${CELL} text-right font-mono tabular-nums text-foreground`}
                      >
                        {row.accuracy}
                      </td>
                      <td
                        className={`${CELL} text-right font-mono tabular-nums text-muted-foreground`}
                      >
                        {row.loss}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <p>
            The test slices were never used during training or for any decision
            about the model, so the test row is the fairest of the three. Train
            accuracy is measured with random crops and flips still switched on,
            which makes it harder than the clean centre crops used for
            validation and test — that is why it looks lower.
          </p>

          <figure className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-border bg-white p-3 sm:p-4">
              <Image
                src="/images/training-curves.png"
                alt="Two line charts over 25 epochs: validation accuracy climbs from about 98.3% to 99.25%, and validation loss falls from about 0.049 to 0.022."
                width={1100}
                height={396}
                sizes="(min-width: 1024px) 700px, 100vw"
                className="h-auto w-full"
              />
            </div>
            <figcaption className="text-xs leading-relaxed text-muted-foreground">
              Validation accuracy and loss across the 25 epochs, from the
              notebook.
            </figcaption>
          </figure>
        </Section>

        <Section heading="Dataset">
          <p>
            The 19,685 slices come from the Kaggle dataset “CT Scans for
            COVID-19 Classification”, built from the iCTCF resource. Each class
            was shuffled with seed 42 and cut into about 70% training, 15%
            validation and 15% test slices.
          </p>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[24rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className={HEAD_CELL}>
                    Code
                  </th>
                  <th scope="col" className={HEAD_CELL}>
                    Class
                  </th>
                  <th scope="col" className={`${HEAD_CELL} text-right`}>
                    Slices
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DATASET_ROWS.map((row) => (
                  <tr key={row.code}>
                    <th
                      scope="row"
                      className={`${CELL} text-left font-mono text-xs font-medium text-foreground`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`size-2 rounded-full ${CLASS_INFO[row.code].bar}`}
                        />
                        {row.code}
                      </span>
                    </th>
                    <td className={`${CELL} text-foreground`}>{row.description}</td>
                    <td
                      className={`${CELL} text-right font-mono tabular-nums text-muted-foreground`}
                    >
                      {row.slices}
                    </td>
                  </tr>
                ))}
                <tr className="bg-secondary/70">
                  <th
                    scope="row"
                    className={`${CELL} text-left font-mono text-xs font-medium text-foreground`}
                  >
                    Total
                  </th>
                  <td className={`${CELL} text-foreground`}>All three classes</td>
                  <td
                    className={`${CELL} text-right font-mono tabular-nums text-foreground`}
                  >
                    19,685
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section heading="Verification">
          <p>
            The notebook trains and evaluates in PyTorch; this site ships the
            same weights as <Code>model.onnx</Code>. To check that nothing was
            lost in between, the export was compared with the original
            checkpoint and with the numbers the notebook reports.
          </p>

          <ul className="space-y-3">
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span>
                <span className="font-medium text-foreground">
                  Exported model vs checkpoint.
                </span>{' '}
                Logits from <Code>model.onnx</Code> and from the PyTorch
                checkpoint never differed by more than 0.0002 on a random
                input, and by at most 0.00003 on nine test slices.
              </span>
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span>
                <span className="font-medium text-foreground">
                  Test set reproduced.
                </span>{' '}
                Running <Code>model.onnx</Code> over the 2,956 test slices gives
                99.76% accuracy and 0.0070 loss, with 7 mistakes — the same
                figures the notebook prints. Validation matches too: 99.25% and
                0.0216 on 2,951 slices.
              </span>
            </li>
            <li className="flex gap-3">
              <span
                aria-hidden="true"
                className="mt-2.5 size-1.5 shrink-0 rounded-full bg-primary"
              />
              <span>
                <span className="font-medium text-foreground">
                  Browser matches the notebook.
                </span>{' '}
                Nine test slices were uploaded to the demo and compared with the
                PyTorch checkpoint. All nine got the same predicted class, and
                the probabilities stayed within 0.2 percentage points of the
                reference.
              </span>
            </li>
          </ul>

          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
              <caption className="sr-only">
                Predicted class on nine test slices: PyTorch reference versus
                this web app
              </caption>
              <thead>
                <tr className="border-b border-border">
                  <th scope="col" className={HEAD_CELL}>
                    Slice
                  </th>
                  <th scope="col" className={HEAD_CELL}>
                    True class
                  </th>
                  <th scope="col" className={HEAD_CELL}>
                    Notebook (PyTorch)
                  </th>
                  <th scope="col" className={HEAD_CELL}>
                    This app
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {BROWSER_CHECK.map((row) => (
                  <tr key={row.file}>
                    <th
                      scope="row"
                      className={`${CELL} text-left font-mono text-xs font-medium text-foreground`}
                    >
                      {row.file}
                    </th>
                    <td className={`${CELL} font-mono text-xs text-muted-foreground`}>
                      {row.truth}
                    </td>
                    <td className={`${CELL} text-foreground`}>
                      {row.reference}{' '}
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {row.referencePct}%
                      </span>
                    </td>
                    <td className={`${CELL} text-foreground`}>
                      {row.browser}{' '}
                      <span className="font-mono text-xs tabular-nums text-muted-foreground">
                        {row.browserPct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p>
            The last three rows are slices the model classifies incorrectly;
            the demo makes the same mistakes, with the same confidence. The
            small probability gaps in the browser come from image decoding:
            browsers and Pillow do not decode every JPEG pixel identically.
          </p>
          <p>
            These numbers still need the caveats on the{' '}
            <Link
              href="/limitations"
              className="font-medium text-primary underline-offset-4 hover:underline"
            >
              limitations
            </Link>{' '}
            page: the split is per slice, not per patient.
          </p>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-8">
          <Link
            href="/limitations"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            What these numbers do not prove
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
