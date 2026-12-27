import { ShieldCheck } from 'lucide-react'

import { CLASS_INFO } from '@/lib/classes'
import type { Prediction } from '@/lib/classifier'
import { cn } from '@/lib/utils'

function formatDuration(ms: number): string {
  if (ms < 1000) return `${Math.max(1, Math.round(ms))} ms`
  return `${(ms / 1000).toFixed(2)} s`
}

export function ResultReadout({
  predictions,
  elapsedMs,
  inputPreview,
}: {
  predictions: Prediction[]
  elapsedMs: number
  inputPreview: string
}) {
  const top = predictions[0]
  const topInfo = CLASS_INFO[top.code]

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
        <div className="min-w-0">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
            Predicted class
          </p>
          <p className="mt-1.5 text-2xl font-medium tracking-tight text-balance sm:text-[1.75rem]">
            {topInfo.name}
          </p>
          <p className="mt-1.5 font-mono text-xs text-muted-foreground">
            {(top.probability * 100).toFixed(1)}% probability ·{' '}
            {formatDuration(elapsedMs)} on this device
          </p>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1 font-mono text-xs text-foreground">
          <span
            aria-hidden="true"
            className={cn('size-2 rounded-full', topInfo.bar)}
          />
          {top.code}
        </span>
      </div>

      <ul
        aria-label="Probability for each class"
        className="mt-6 space-y-4"
      >
        {predictions.map((prediction) => {
          const info = CLASS_INFO[prediction.code]
          const percent = prediction.probability * 100
          const isTop = prediction.code === top.code
          return (
            <li key={prediction.code}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span
                  className={cn(
                    isTop ? 'font-medium text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {info.name}
                  <span className="ml-2 font-mono text-xs text-muted-foreground">
                    {info.code}
                  </span>
                </span>
                <span
                  className={cn(
                    'font-mono text-xs tabular-nums',
                    isTop ? 'text-foreground' : 'text-muted-foreground',
                  )}
                >
                  {percent.toFixed(1)}%
                </span>
              </div>
              <div
                className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted"
                aria-hidden="true"
              >
                <div
                  className={cn(
                    'h-full rounded-full transition-[width] duration-500 ease-out',
                    info.bar,
                    !isTop && 'opacity-70',
                  )}
                  style={{ width: `${Math.min(Math.max(percent, 0), 100)}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {inputPreview ? (
            // eslint-disable-next-line @next/next/no-img-element -- data URL from a canvas, not a static asset
            <img
              src={inputPreview}
              alt="The 224 by 224 centre crop that was fed to the model"
              width={48}
              height={48}
              className="size-12 shrink-0 rounded-md border border-border object-cover"
            />
          ) : null}
          <p className="max-w-[17rem] text-xs leading-relaxed text-muted-foreground">
            Model input: 224 × 224 centre crop of the slice, normalised with
            ImageNet statistics.
          </p>
        </div>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <ShieldCheck
            className="size-3.5 shrink-0 text-primary"
            aria-hidden="true"
          />
          Computed in this browser tab. The slice was not uploaded.
        </p>
      </div>
    </div>
  )
}
