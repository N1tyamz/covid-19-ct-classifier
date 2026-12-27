'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, DragEvent } from 'react'
import { ImageUp, LoaderCircle, TriangleAlert, Upload } from 'lucide-react'

import { ResultReadout } from '@/components/demo/result-readout'
import { Button } from '@/components/ui/button'
import { CLASS_INFO } from '@/lib/classes'
import {
  ModelError,
  loadClassifier,
  type Prediction,
} from '@/lib/classifier'
import { EXAMPLE_SLICES, type ExampleSlice } from '@/lib/examples'
import {
  SliceError,
  decodeSlice,
  isSupportedSliceFile,
  preprocessSlice,
} from '@/lib/preprocess'
import { cn } from '@/lib/utils'

const MAX_FILE_BYTES = 20 * 1024 * 1024

type SelectedSlice = {
  fileName: string
  url: string
  width: number
  height: number
}

type BusyStage = 'model' | 'prepare' | 'infer'

type Readout =
  | { kind: 'idle' }
  | { kind: 'busy'; stage: BusyStage; progress: number | null }
  | {
      kind: 'done'
      predictions: Prediction[]
      elapsedMs: number
      inputPreview: string
    }
  | { kind: 'error'; title: string; detail: string }

function busyCopy(stage: BusyStage, progress: number | null) {
  if (stage === 'model') {
    if (progress === 1) {
      return {
        title: 'Starting the model',
        detail: 'Preparing the ONNX graph to run with WebAssembly.',
      }
    }
    return {
      title: 'Loading the model',
      detail:
        '17 MB, downloaded once per visit. It runs in this tab with ONNX Runtime Web.',
    }
  }
  if (stage === 'prepare') {
    return {
      title: 'Reading the slice',
      detail:
        'Resizing the shorter side to 256 px, centre cropping to 224 × 224 and normalising.',
    }
  }
  return {
    title: 'Running MobileNetV3-Large',
    detail: 'One forward pass on this device.',
  }
}

export function CtClassifierDemo() {
  const [slice, setSlice] = useState<SelectedSlice | null>(null)
  const [readout, setReadout] = useState<Readout>({ kind: 'idle' })
  const [isDragging, setIsDragging] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const runIdRef = useRef(0)
  const sliceUrlRef = useRef<string | null>(null)
  const lastFileRef = useRef<File | null>(null)
  const dragDepthRef = useRef(0)

  useEffect(() => {
    return () => {
      if (sliceUrlRef.current) URL.revokeObjectURL(sliceUrlRef.current)
    }
  }, [])

  const openPicker = useCallback(() => inputRef.current?.click(), [])

  const classify = useCallback(async (file: File) => {
    const runId = ++runIdRef.current
    let active = true
    const isCurrent = () => active && runId === runIdRef.current
    lastFileRef.current = file

    const url = URL.createObjectURL(file)

    try {
      setReadout({ kind: 'busy', stage: 'model', progress: null })

      const [classifier, bitmap] = await Promise.all([
        loadClassifier((fraction) => {
          if (isCurrent()) {
            setReadout({ kind: 'busy', stage: 'model', progress: fraction })
          }
        }),
        decodeSlice(file),
      ])

      if (!isCurrent()) {
        bitmap.close()
        if (sliceUrlRef.current !== url) URL.revokeObjectURL(url)
        return
      }

      if (sliceUrlRef.current) URL.revokeObjectURL(sliceUrlRef.current)
      sliceUrlRef.current = url
      setSlice({
        fileName: file.name,
        url,
        width: bitmap.width,
        height: bitmap.height,
      })

      const inferStartedAt = performance.now()
      setReadout({ kind: 'busy', stage: 'prepare', progress: null })
      const prepared = preprocessSlice(bitmap)
      bitmap.close()

      if (!isCurrent()) return

      setReadout({ kind: 'busy', stage: 'infer', progress: null })
      const predictions = await classifier.predict(prepared.data)
      if (!isCurrent()) return

      setReadout({
        kind: 'done',
        predictions,
        elapsedMs: performance.now() - inferStartedAt,
        inputPreview: prepared.inputPreview,
      })
    } catch (error) {
      active = false
      if (sliceUrlRef.current !== url) URL.revokeObjectURL(url)
      if (runId !== runIdRef.current) return

      if (error instanceof SliceError) {
        setReadout({
          kind: 'error',
          title: 'That image cannot be used',
          detail: error.message,
        })
      } else if (error instanceof ModelError) {
        setReadout({ kind: 'error', title: error.message, detail: error.detail })
      } else {
        setReadout({
          kind: 'error',
          title: 'The slice could not be classified',
          detail:
            'Something went wrong while preparing or running the model. Try another JPG or PNG slice.',
        })
      }
    }
  }, [])

  const clearSelection = useCallback(() => {
    if (sliceUrlRef.current) {
      URL.revokeObjectURL(sliceUrlRef.current)
      sliceUrlRef.current = null
    }
    setSlice(null)
  }, [])

  const showInputError = useCallback(
    (title: string, detail: string) => {
      runIdRef.current += 1
      lastFileRef.current = null
      clearSelection()
      setReadout({ kind: 'error', title, detail })
    },
    [clearSelection],
  )

  const handleFile = useCallback(
    (file: File) => {
      if (!isSupportedSliceFile(file)) {
        showInputError(
          'That file is not a JPG or PNG',
          'This demo reads one chest CT slice as a JPG or PNG image.',
        )
        return
      }
      if (file.size === 0) {
        showInputError(
          'That file is empty',
          'The file has no data. Choose another JPG or PNG slice.',
        )
        return
      }
      if (file.size > MAX_FILE_BYTES) {
        showInputError(
          'That file is too large',
          'Choose a JPG or PNG under 20 MB. A single CT slice is usually well below 1 MB.',
        )
        return
      }
      void classify(file)
    },
    [classify, showInputError],
  )

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (file) handleFile(file)
  }

  const classifyExample = async (example: ExampleSlice) => {
    try {
      const response = await fetch(example.src)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const blob = await response.blob()
      handleFile(
        new File([blob], example.fileName, {
          type: blob.type || 'image/jpeg',
        }),
      )
    } catch {
      showInputError(
        'The example slice did not load',
        'The example image could not be downloaded. Choose a JPG or PNG from your device instead.',
      )
    }
  }

  const reset = () => {
    runIdRef.current += 1
    lastFileRef.current = null
    clearSelection()
    setReadout({ kind: 'idle' })
  }

  const retry = () => {
    const file = lastFileRef.current
    if (file) void classify(file)
  }

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepthRef.current += 1
    setIsDragging(true)
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1)
    if (dragDepthRef.current === 0) setIsDragging(false)
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    dragDepthRef.current = 0
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const busy = readout.kind === 'busy' ? readout : null
  const busyText = busy ? busyCopy(busy.stage, busy.progress) : null
  const progressPercent =
    busy?.stage === 'model' && busy.progress !== null
      ? Math.round(busy.progress * 100)
      : null

  return (
    <section
      aria-label="CT slice classifier"
      className="overflow-hidden rounded-2xl border border-border bg-card shadow-[0_1px_2px_rgba(16,32,42,0.04),0_28px_56px_-36px_rgba(16,32,42,0.35)]"
    >
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative bg-viewer text-viewer-foreground transition-shadow',
          isDragging && 'ring-2 ring-inset ring-primary',
        )}
      >
        <div className="relative flex min-h-[19rem] items-center justify-center p-4 sm:min-h-[24rem] sm:p-6">
          {slice ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element -- object URL of a local file */}
              <img
                src={slice.url}
                alt={`Chest CT slice selected for classification: ${slice.fileName}`}
                width={slice.width}
                height={slice.height}
                className="max-h-[20rem] w-auto max-w-full rounded-md object-contain sm:max-h-[24rem]"
              />
              <p className="pointer-events-none absolute left-4 top-4 max-w-[calc(100%-2rem)] truncate rounded-full bg-viewer/85 px-2.5 py-1 font-mono text-xs text-viewer-foreground/90 ring-1 ring-viewer-border backdrop-blur">
                {slice.fileName} · {slice.width}×{slice.height}
              </p>
            </>
          ) : (
            <button
              type="button"
              onClick={openPicker}
              className={cn(
                'group flex w-full max-w-md flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-6 py-10 text-center outline-none transition-colors focus-visible:ring-3 focus-visible:ring-viewer-foreground/40 sm:py-12',
                isDragging
                  ? 'border-primary bg-primary/10'
                  : 'border-viewer-border bg-viewer/40 hover:border-viewer-muted hover:bg-viewer',
              )}
            >
              <span
                aria-hidden="true"
                className="mb-1 grid size-11 place-items-center rounded-full border border-viewer-border bg-viewer text-viewer-foreground"
              >
                {isDragging ? (
                  <Upload className="size-5" />
                ) : (
                  <ImageUp className="size-5" />
                )}
              </span>
              <span className="text-base font-medium text-viewer-foreground">
                {isDragging
                  ? 'Release to load the slice'
                  : 'Drop a chest CT slice here'}
              </span>
              <span className="text-sm text-viewer-muted">
                or{' '}
                <span className="underline decoration-viewer-border underline-offset-4 group-hover:decoration-viewer-muted">
                  choose a JPG or PNG
                </span>
              </span>
              <span className="mt-2 font-mono text-xs text-viewer-muted">
                One axial slice · JPG or PNG · stays on this device
              </span>
            </button>
          )}
        </div>
      </div>

      <div className="px-5 py-6 sm:px-7 sm:py-7">
        {readout.kind === 'idle' && (
          <p className="max-w-xl text-sm leading-relaxed text-muted-foreground text-pretty">
            Pick one axial chest CT slice to get a predicted class and a
            probability for each of the three classes. The first slice downloads
            the 17 MB model once; every prediction then runs on this device, so
            the image never leaves your browser.
          </p>
        )}

        {busy && busyText && (
          <div role="status">
            <div className="flex items-start gap-3">
              <LoaderCircle
                className="mt-0.5 size-4 shrink-0 animate-spin text-primary"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">
                  {busyText.title}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {busyText.detail}
                </p>
              </div>
              {progressPercent !== null && (
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {progressPercent}%
                </span>
              )}
            </div>
            {busy.stage === 'model' && (
              <div
                role="progressbar"
                aria-label="Model download"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressPercent ?? undefined}
                className="mt-4 h-1 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn(
                    'h-full rounded-full bg-primary transition-[width] duration-200',
                    progressPercent === null && 'w-1/3 animate-pulse',
                  )}
                  style={
                    progressPercent === null
                      ? undefined
                      : { width: `${progressPercent}%` }
                  }
                />
              </div>
            )}
          </div>
        )}

        {readout.kind === 'done' && (
          <>
            <ResultReadout
              predictions={readout.predictions}
              elapsedMs={readout.elapsedMs}
              inputPreview={readout.inputPreview}
            />
            <div className="mt-5 flex flex-wrap gap-2 border-t border-border pt-5">
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3"
                onClick={openPicker}
              >
                Choose another slice
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-3 text-muted-foreground"
                onClick={reset}
              >
                Clear
              </Button>
            </div>
          </>
        )}

        {readout.kind === 'error' && (
          <div role="alert" className="flex items-start gap-3">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-foreground">
                {readout.title}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {readout.detail}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {slice && lastFileRef.current ? (
                  <>
                    <Button size="sm" className="h-8 px-3" onClick={retry}>
                      Try again
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3"
                      onClick={openPicker}
                    >
                      Choose a slice
                    </Button>
                  </>
                ) : (
                  <Button size="sm" className="h-8 px-3" onClick={openPicker}>
                    Choose a slice
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 border-t border-border pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-muted-foreground">
              No slice handy? Try a test slice
            </p>
            <ul className="flex flex-wrap gap-2">
              {EXAMPLE_SLICES.map((example) => {
                const info = CLASS_INFO[example.code]
                return (
                  <li key={example.code}>
                    <button
                      type="button"
                      onClick={() => void classifyExample(example)}
                      className="flex items-center gap-2.5 rounded-lg border border-border bg-background py-1.5 pl-1.5 pr-3 text-left outline-none transition-colors hover:border-primary/50 hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- small static example */}
                      <img
                        src={example.src}
                        alt=""
                        width={36}
                        height={36}
                        className="size-9 rounded-md border border-border object-cover"
                      />
                      <span>
                        <span className="block text-sm font-medium leading-tight text-foreground">
                          {info.name}
                        </span>
                        <span className="block font-mono text-xs leading-tight text-muted-foreground">
                          {example.fileName}
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            The examples are held-out test slices from the dataset; the label
            shown is the dataset&apos;s ground truth, not a model output.
          </p>
        </div>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,.jpg,.jpeg,.png"
        tabIndex={-1}
        aria-hidden="true"
        className="sr-only"
        onChange={handleInputChange}
      />
    </section>
  )
}
