import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'

import { PageIntro } from '@/components/page-intro'
import { TRAINING_SETTINGS } from '@/lib/site'

export const metadata: Metadata = {
  title: 'How it works',
  description:
    'The MobileNetV3-Large architecture, its 960 → 1,280 → 3 classification head, the preprocessing pipeline and the training settings behind this CT slice classifier.',
}

const HEAD_FLOW = [
  { title: 'MobileNetV3-Large', detail: 'ImageNet-pretrained backbone' },
  { title: '960 features', detail: 'after global pooling' },
  { title: 'Linear → 1280', detail: 'ReLU, then 20% dropout' },
  { title: 'Linear → 3', detail: 'one logit per class' },
  { title: 'Softmax', detail: 'probabilities that sum to 1' },
]

const PREPROCESSING_STEPS = [
  {
    title: 'Convert to RGB',
    body: 'Grayscale CT slices become three identical colour channels.',
  },
  {
    title: 'Resize the shorter side to 256 px',
    body: 'The longer side is scaled in proportion, so the image keeps its shape.',
  },
  {
    title: 'Centre crop 224 × 224',
    body: 'The window the network was trained on.',
  },
  {
    title: 'Scale and normalise',
    body: 'Pixels go to 0–1, then subtract the mean [0.485, 0.456, 0.406] and divide by the std [0.229, 0.224, 0.225].',
  },
  {
    title: 'Run the model and apply softmax',
    body: 'One NCHW float32 tensor of shape 1 × 3 × 224 × 224 goes in; three logits come out and are turned into probabilities.',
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

export default function HowItWorksPage() {
  return (
    <>
      <PageIntro
        eyebrow="How it works"
        title="A small image network, exported to run in your browser"
        lede="The classifier is MobileNetV3-Large, pretrained on ImageNet and fine-tuned end to end on chest CT slices. The trained weights were exported to ONNX and are executed on this device with ONNX Runtime Web."
      />

      <div className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8 sm:pt-14">
        <Section heading="The model">
          <p>
            MobileNetV3-Large is a compact convolutional network built for
            phones. In this project it turns a 224 × 224 slice into a vector of
            960 features, and a small classification head maps those features to
            three scores.
          </p>

          <figure className="space-y-4">
            <ol className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-stretch">
              {HEAD_FLOW.map((step, index) => (
                <li
                  key={step.title}
                  className="flex flex-1 flex-col items-center gap-2 sm:flex-row"
                >
                  <div className="w-full flex-1 rounded-lg border border-border bg-card px-3 py-3 text-center">
                    <p className="font-mono text-xs font-medium text-foreground">
                      {step.title}
                    </p>
                    <p className="mt-1 text-xs leading-snug text-muted-foreground">
                      {step.detail}
                    </p>
                  </div>
                  {index < HEAD_FLOW.length - 1 && (
                    <>
                      <ArrowRight
                        className="hidden size-4 shrink-0 text-muted-foreground sm:block"
                        aria-hidden="true"
                      />
                      <ArrowDown
                        className="size-4 shrink-0 text-muted-foreground sm:hidden"
                        aria-hidden="true"
                      />
                    </>
                  )}
                </li>
              ))}
            </ol>
            <figcaption className="text-xs leading-relaxed text-muted-foreground">
              The classification head. It replaces MobileNetV3&apos;s original
              1,000-class ImageNet head; the whole network was fine-tuned,
              about 4.2 million trainable parameters in total.
            </figcaption>
          </figure>

          <figure className="space-y-3">
            <div className="overflow-hidden rounded-xl border border-border bg-white p-3 sm:p-5">
              <Image
                src="/images/mobilenetv3-architecture.png"
                alt="Diagram of the MobileNetV3-Large stages, from a 224 × 224 × 3 input through five stages of depthwise separable and inverted residual blocks to a 7 × 7 × 960 feature map."
                width={578}
                height={346}
                sizes="(min-width: 1024px) 620px, 100vw"
                className="mx-auto h-auto w-full max-w-xl"
              />
            </div>
            <figcaption className="text-xs leading-relaxed text-muted-foreground">
              MobileNetV3-Large stages in the original project&apos;s figure. In
              this classifier the final 1 × 1 convolutions are replaced by the
              960 → 1,280 → 3 dense head above.
            </figcaption>
          </figure>
        </Section>

        <Section heading="Preprocessing">
          <p>
            The demo prepares each slice exactly as the notebook prepares its
            validation and test images.
          </p>
          <ol className="space-y-4">
            {PREPROCESSING_STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 font-mono text-xs tabular-nums text-primary"
                >
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p>
            In code that is <Code>transforms.Resize(256)</Code>,{' '}
            <Code>transforms.CenterCrop(224)</Code>,{' '}
            <Code>transforms.ToTensor()</Code> and{' '}
            <Code>transforms.Normalize(...)</Code>. The browser repeats the same
            steps with the Canvas API, including torchvision&apos;s round-half-to-even
            rule for choosing the crop offset.
          </p>
          <p>
            The order of the three outputs is read from{' '}
            <Code>/public/labels.json</Code>, which the export script writes
            straight from the checkpoint: <Code>NiCT → 0</Code>,{' '}
            <Code>nCT → 1</Code>, <Code>pCT → 2</Code>.
          </p>
        </Section>

        <Section heading="Training">
          <p>
            The model was fine-tuned on 13,778 slices for 25 epochs. Everything
            that matters for reproducing the run is in this table.
          </p>
          <dl className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card text-sm">
            {TRAINING_SETTINGS.map((setting) => (
              <div
                key={setting.name}
                className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,10rem)_minmax(0,1fr)] sm:gap-4"
              >
                <dt className="text-muted-foreground">{setting.name}</dt>
                <dd className="text-foreground">{setting.value}</dd>
              </div>
            ))}
          </dl>
          <p>
            Training ran on a MacBook Pro M5 Pro through PyTorch&apos;s MPS
            backend and took about 41 minutes. The notebook reports 98.70% on
            the training set (measured with random crops and flips still on),
            99.25% on validation and 99.76% on the test set.
          </p>
        </Section>

        <Section heading="In the browser">
          <p>
            There is no inference server. On your first slice the page downloads{' '}
            <Code>model.onnx</Code> (17 MB), the three class names from{' '}
            <Code>labels.json</Code> and the WebAssembly build of ONNX Runtime
            Web, served from <Code>/ort/</Code>. ONNX Runtime then runs the graph
            on one CPU thread, which needs no special cross-origin headers.
          </p>
          <p>
            Your image is decoded and preprocessed on a canvas in this tab and
            fed to the model as a tensor. It is never sent over the network, so
            the demo works the same way on a phone as on a laptop.
          </p>
        </Section>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border py-8">
          <Link
            href="/results"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
          >
            Results and verification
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
