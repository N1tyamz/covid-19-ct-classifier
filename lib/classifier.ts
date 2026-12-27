import { isClassCode, type ClassCode } from './classes'
import { INPUT_SIZE } from './preprocess'

export type Prediction = {
  code: ClassCode
  probability: number
}

export type Classifier = {
  classes: ClassCode[]
  predict: (input: Float32Array) => Promise<Prediction[]>
}

export class ModelError extends Error {
  detail: string

  constructor(message: string, detail: string) {
    super(message)
    this.name = 'ModelError'
    this.detail = detail
  }
}

const MODEL_URL = '/model.onnx'
const LABELS_URL = '/labels.json'
const WASM_PATH = '/ort/ort-wasm-simd-threaded.wasm'
const WASM_MJS_PATH = '/ort/ort-wasm-simd-threaded.mjs'

let classifierPromise: Promise<Classifier> | null = null
const progressListeners = new Set<(fraction: number) => void>()

function reportProgress(fraction: number) {
  for (const listener of progressListeners) listener(fraction)
}

/** Loads the ONNX session once per page and shares it between slices. */
export function loadClassifier(
  onProgress?: (fraction: number) => void,
): Promise<Classifier> {
  if (onProgress) progressListeners.add(onProgress)
  if (!classifierPromise) {
    classifierPromise = createClassifier(reportProgress).catch((error) => {
      classifierPromise = null
      throw error
    })
  }
  return classifierPromise.finally(() => {
    if (onProgress) progressListeners.delete(onProgress)
  })
}

async function createClassifier(
  report: (fraction: number) => void,
): Promise<Classifier> {
  let ort: typeof import('onnxruntime-web/wasm')
  try {
    ort = await import('onnxruntime-web/wasm')
  } catch {
    throw new ModelError(
      'The in-browser runtime did not load.',
      'ONNX Runtime Web could not be downloaded. Check your connection and reload the page.',
    )
  }

  const labelsPromise = fetchLabels()
  const modelBytes = await downloadModel(report)

  ort.env.wasm.wasmPaths = { wasm: WASM_PATH, mjs: WASM_MJS_PATH }
  // One thread keeps the demo working without cross-origin isolation headers.
  ort.env.wasm.numThreads = 1

  let session: import('onnxruntime-web/wasm').InferenceSession
  try {
    session = await ort.InferenceSession.create(modelBytes, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    })
  } catch {
    throw new ModelError(
      'The model could not be started.',
      'This browser could not run the ONNX model with WebAssembly. A current version of Chrome, Firefox, Edge or Safari is required.',
    )
  }

  const classes = await labelsPromise

  return {
    classes,
    async predict(input) {
      const tensor = new ort.Tensor('float32', input, [
        1,
        3,
        INPUT_SIZE,
        INPUT_SIZE,
      ])

      let logits: ArrayLike<number>
      try {
        const outputs = await session.run({ image: tensor })
        logits = outputs.logits.data as ArrayLike<number>
      } catch {
        throw new ModelError(
          'The slice could not be classified.',
          'The model failed while reading this image. Try another JPG or PNG slice.',
        )
      }

      if (logits.length !== classes.length) {
        throw new ModelError(
          'The model returned an unexpected output.',
          `Expected ${classes.length} logits but received ${logits.length}.`,
        )
      }

      const probabilities = softmax(Array.from(logits))
      return classes
        .map((code, index) => ({ code, probability: probabilities[index] }))
        .sort((a, b) => b.probability - a.probability)
    },
  }
}

async function fetchLabels(): Promise<ClassCode[]> {
  let response: Response
  try {
    response = await fetch(LABELS_URL)
  } catch {
    throw new ModelError(
      'The class labels did not load.',
      'public/labels.json could not be fetched. Check your connection and reload the page.',
    )
  }
  if (response.status === 404) {
    throw new ModelError(
      'The class labels file is missing.',
      'public/labels.json was not found on this deployment, so the class order is unknown and no prediction can be shown.',
    )
  }
  if (!response.ok) {
    throw new ModelError(
      'The class labels did not load.',
      `Fetching public/labels.json failed (HTTP ${response.status}).`,
    )
  }

  const raw: unknown = await response.json().catch(() => null)
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new ModelError(
      'The class labels are not valid.',
      'public/labels.json does not contain a class-to-index map.',
    )
  }

  const entries = Object.entries(raw as Record<string, unknown>)
  if (entries.length !== 3) {
    throw new ModelError(
      'The class labels are not valid.',
      `public/labels.json lists ${entries.length} classes; the model has 3.`,
    )
  }

  const classes: (ClassCode | undefined)[] = new Array(entries.length)
  for (const [name, index] of entries) {
    if (
      !isClassCode(name) ||
      typeof index !== 'number' ||
      !Number.isInteger(index) ||
      index < 0 ||
      index >= entries.length ||
      classes[index]
    ) {
      throw new ModelError(
        'The class labels are not valid.',
        'public/labels.json must map nCT, pCT and NiCT to the indices 0, 1 and 2.',
      )
    }
    classes[index] = name
  }
  if (classes.some((code) => code === undefined)) {
    throw new ModelError(
      'The class labels are not valid.',
      'public/labels.json is missing an index for one of the three classes.',
    )
  }

  return classes as ClassCode[]
}

async function downloadModel(
  report: (fraction: number) => void,
): Promise<Uint8Array> {
  let response: Response
  try {
    response = await fetch(MODEL_URL)
  } catch {
    throw new ModelError(
      'The model did not download.',
      'public/model.onnx could not be fetched. Check your connection and try again.',
    )
  }
  if (response.status === 404) {
    throw new ModelError(
      'The model file is missing.',
      'public/model.onnx was not found on this deployment, so no prediction can be shown.',
    )
  }
  if (!response.ok || !response.body) {
    throw new ModelError(
      'The model did not download.',
      `Fetching public/model.onnx failed (HTTP ${response.status}).`,
    )
  }

  const total = Number(response.headers.get('content-length') ?? 0)
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let received = 0
  let lastReported = -1

  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
    received += value.byteLength
    if (total > 0) {
      const fraction = Math.min(received / total, 1)
      if (fraction - lastReported >= 0.02 || fraction === 1) {
        lastReported = fraction
        report(fraction)
      }
    }
  }

  if (received === 0) {
    throw new ModelError(
      'The model file is empty.',
      'public/model.onnx returned no data, so no prediction can be shown.',
    )
  }

  const bytes = new Uint8Array(received)
  let offset = 0
  for (const chunk of chunks) {
    bytes.set(chunk, offset)
    offset += chunk.byteLength
  }
  return bytes
}

function softmax(logits: number[]): number[] {
  const max = Math.max(...logits)
  const exps = logits.map((value) => Math.exp(value - max))
  const sum = exps.reduce((total, value) => total + value, 0)
  return exps.map((value) => value / sum)
}
