import type { ClassCode } from './classes'

export type ExampleSlice = {
  code: ClassCode
  src: string
  fileName: string
}

// Test-set slices from the dataset. Labels are the dataset's ground truth,
// which the notebook itself evaluates against.
export const EXAMPLE_SLICES: ExampleSlice[] = [
  { code: 'nCT', src: '/examples/nCT998.jpg', fileName: 'nCT998.jpg' },
  { code: 'pCT', src: '/examples/pCT3824.jpg', fileName: 'pCT3824.jpg' },
  { code: 'NiCT', src: '/examples/NiCT3205.jpg', fileName: 'NiCT3205.jpg' },
]
