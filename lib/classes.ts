export type ClassCode = 'nCT' | 'pCT' | 'NiCT'

export type ClassInfo = {
  code: ClassCode
  name: string
  fullName: string
  description: string
  count: number
  bar: string
}

export const CLASS_INFO: Record<ClassCode, ClassInfo> = {
  nCT: {
    code: 'nCT',
    name: 'Normal',
    fullName: 'Normal CT scan',
    description: 'The lungs are visible and show no signs of COVID-19.',
    count: 9979,
    bar: 'bg-class-normal',
  },
  pCT: {
    code: 'pCT',
    name: 'COVID-19 positive',
    fullName: 'COVID-19 positive CT scan',
    description: 'The lungs show changes typical of COVID-19 pneumonia.',
    count: 4001,
    bar: 'bg-class-covid',
  },
  NiCT: {
    code: 'NiCT',
    name: 'Non-informative',
    fullName: 'Non-informative CT slice',
    description: 'The slice does not show enough of the lungs to judge.',
    count: 5705,
    bar: 'bg-class-noninformed',
  },
}

// The order used in the notebook's readable names and on the class cards.
export const CLASS_DISPLAY_ORDER: ClassCode[] = ['nCT', 'pCT', 'NiCT']

export function isClassCode(value: string): value is ClassCode {
  return value === 'nCT' || value === 'pCT' || value === 'NiCT'
}
