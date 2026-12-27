export const INPUT_SIZE = 224
export const SHORT_SIDE = 256

const MEAN = [0.485, 0.456, 0.406] as const
const STD = [0.229, 0.224, 0.225] as const
const MAX_INPUT_PIXELS = 16_000_000
const MAX_RESIZED_LONG_SIDE = 2048

export type PreparedSlice = {
  data: Float32Array
  inputPreview: string
}

export class SliceError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SliceError'
  }
}

export function isSupportedSliceFile(file: File): boolean {
  if (file.type) {
    return file.type === 'image/jpeg' || file.type === 'image/png'
  }
  return /\.(jpe?g|png)$/i.test(file.name)
}

export async function decodeSlice(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    try {
      return await createImageBitmap(file)
    } catch {
      throw new SliceError(
        'The image could not be read. The file may be damaged or not an image.',
      )
    }
  }
}

// Python's round() breaks ties towards the even neighbour, which is what
// torchvision's CenterCrop uses to pick the crop offset.
function roundHalfToEven(value: number): number {
  const lower = Math.floor(value)
  const diff = value - lower
  if (diff < 0.5) return lower
  if (diff > 0.5) return lower + 1
  return lower % 2 === 0 ? lower : lower + 1
}

function toByte(value: number): number {
  if (value <= 0) return 0
  if (value >= 255) return 255
  return Math.round(value)
}

type ResampleTable = {
  starts: Int32Array
  weights: Float32Array[]
}

/**
 * Coefficients for Pillow's antialiased bilinear resize (ImagingResample):
 * a triangle filter whose support is scaled up when shrinking, with edge
 * clamping and weights normalised per output pixel.
 */
function buildResampleTable(
  inputSize: number,
  outputSize: number,
): ResampleTable {
  const scale = inputSize / outputSize
  const filterScale = Math.max(scale, 1)
  const support = filterScale
  const inverseFilterScale = 1 / filterScale

  const starts = new Int32Array(outputSize)
  const weights: Float32Array[] = new Array(outputSize)

  for (let index = 0; index < outputSize; index++) {
    const center = (index + 0.5) * scale
    let start = Math.trunc(center - support + 0.5)
    if (start < 0) start = 0
    let end = Math.trunc(center + support + 0.5)
    if (end > inputSize) end = inputSize

    const taps = end - start
    const row = new Float32Array(Math.max(taps, 0))
    let total = 0

    for (let tap = 0; tap < taps; tap++) {
      const distance = Math.abs(
        (start + tap - center + 0.5) * inverseFilterScale,
      )
      const weight = Math.max(0, 1 - distance)
      row[tap] = weight
      total += weight
    }
    if (total !== 0) {
      for (let tap = 0; tap < taps; tap++) row[tap] /= total
    }

    starts[index] = start
    weights[index] = row
  }

  return { starts, weights }
}

function resampleHorizontal(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  outputWidth: number,
  table: ResampleTable,
): Uint8ClampedArray {
  const output = new Uint8ClampedArray(outputWidth * height * 3)

  for (let y = 0; y < height; y++) {
    const sourceRow = y * width * 4
    const outputRow = y * outputWidth * 3

    for (let x = 0; x < outputWidth; x++) {
      const start = table.starts[x]
      const weights = table.weights[x]
      let red = 0
      let green = 0
      let blue = 0

      for (let tap = 0; tap < weights.length; tap++) {
        const offset = sourceRow + (start + tap) * 4
        const weight = weights[tap]
        red += source[offset] * weight
        green += source[offset + 1] * weight
        blue += source[offset + 2] * weight
      }

      const out = outputRow + x * 3
      output[out] = toByte(red)
      output[out + 1] = toByte(green)
      output[out + 2] = toByte(blue)
    }
  }

  return output
}

function cropResampledRows(
  intermediate: Uint8ClampedArray,
  intermediateWidth: number,
  verticalTable: ResampleTable,
  left: number,
  top: number,
): Uint8ClampedArray {
  const cropped = new Uint8ClampedArray(INPUT_SIZE * INPUT_SIZE * 4)
  const rowLength = INPUT_SIZE * 3
  const accumulator = new Float64Array(rowLength)

  for (let outY = 0; outY < INPUT_SIZE; outY++) {
    const start = verticalTable.starts[top + outY]
    const weights = verticalTable.weights[top + outY]
    accumulator.fill(0)

    for (let tap = 0; tap < weights.length; tap++) {
      const rowOffset = ((start + tap) * intermediateWidth + left) * 3
      const weight = weights[tap]
      for (let i = 0; i < rowLength; i++) {
        accumulator[i] += intermediate[rowOffset + i] * weight
      }
    }

    const outRow = outY * INPUT_SIZE * 4
    for (let outX = 0; outX < INPUT_SIZE; outX++) {
      const out = outRow + outX * 4
      const values = outX * 3
      cropped[out] = toByte(accumulator[values])
      cropped[out + 1] = toByte(accumulator[values + 1])
      cropped[out + 2] = toByte(accumulator[values + 2])
      cropped[out + 3] = 255
    }
  }

  return cropped
}

function croppedToPreview(cropped: Uint8ClampedArray): string {
  const canvas = document.createElement('canvas')
  canvas.width = INPUT_SIZE
  canvas.height = INPUT_SIZE
  const context = canvas.getContext('2d')
  if (!context) return ''
  context.putImageData(new ImageData(cropped, INPUT_SIZE, INPUT_SIZE), 0, 0)
  return canvas.toDataURL('image/jpeg', 0.9)
}

/**
 * Mirrors the notebook's evaluation transform: RGB, resize the shorter side to
 * 256 px with Pillow's bilinear filter, center crop 224 x 224, scale to 0-1,
 * ImageNet normalise, NCHW float32.
 */
export function preprocessSlice(bitmap: ImageBitmap): PreparedSlice {
  const { width, height } = bitmap
  if (width < 1 || height < 1) {
    throw new SliceError('The image has no pixels to read.')
  }
  if (width * height > MAX_INPUT_PIXELS) {
    throw new SliceError(
      'This image has more than 16 megapixels, which is too large to prepare in the browser. Use a single chest CT slice.',
    )
  }

  const resizedWidth =
    width <= height ? SHORT_SIDE : Math.floor((SHORT_SIDE * width) / height)
  const resizedHeight =
    width <= height ? Math.floor((SHORT_SIDE * height) / width) : SHORT_SIDE

  if (Math.max(resizedWidth, resizedHeight) > MAX_RESIZED_LONG_SIDE) {
    throw new SliceError(
      'The image is too elongated to resize for the model. Use a single chest CT slice.',
    )
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    throw new SliceError(
      'This browser could not prepare the image for the model.',
    )
  }
  context.drawImage(bitmap, 0, 0)
  const source = context.getImageData(0, 0, width, height).data
  canvas.width = 0
  canvas.height = 0

  const horizontalTable = buildResampleTable(width, resizedWidth)
  const resized = resampleHorizontal(
    source,
    width,
    height,
    resizedWidth,
    horizontalTable,
  )

  const verticalTable = buildResampleTable(height, resizedHeight)
  const left = roundHalfToEven((resizedWidth - INPUT_SIZE) / 2)
  const top = roundHalfToEven((resizedHeight - INPUT_SIZE) / 2)
  const cropped = cropResampledRows(
    resized,
    resizedWidth,
    verticalTable,
    left,
    top,
  )

  const data = new Float32Array(3 * INPUT_SIZE * INPUT_SIZE)
  const plane = INPUT_SIZE * INPUT_SIZE
  for (let i = 0; i < plane; i++) {
    const offset = i * 4
    data[i] = (cropped[offset] / 255 - MEAN[0]) / STD[0]
    data[plane + i] = (cropped[offset + 1] / 255 - MEAN[1]) / STD[1]
    data[2 * plane + i] = (cropped[offset + 2] / 255 - MEAN[2]) / STD[2]
  }

  return { data, inputPreview: croppedToPreview(cropped) }
}
