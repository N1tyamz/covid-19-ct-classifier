export const SITE_NAME = 'COVID-19 CT Scan Classifier'

export const DISCLAIMER =
  'Educational project. Not a medical device. Do not use for health decisions.'

export const NAV_ITEMS = [
  { href: '/', label: 'Demo' },
  { href: '/how-it-works', label: 'How it works' },
  { href: '/results', label: 'Results' },
  { href: '/limitations', label: 'Limitations' },
  { href: '/credits', label: 'Credits' },
] as const

export type Credit = {
  label: string
  text: string
  href?: string
}

export const CREDITS: Credit[] = [
  {
    label: 'Web app',
    text: 'Nityam Jain',
  },
  {
    label: 'Original model and training code',
    text: 'github.com/chrispathway/covid-ct-classifier',
    href: 'https://github.com/chrispathway/covid-ct-classifier',
  },
  {
    label: 'Dataset',
    text: '\u201cCT Scans for COVID-19 Classification\u201d by Abu Zahid Bin Aziz, CC BY 4.0',
    href: 'https://www.kaggle.com/datasets/azaemon/preprocessed-ct-scans-for-covid19',
  },
  {
    label: 'Source images',
    text: 'Ning, W. et al., iCTCF (2020)',
    href: 'https://www.nature.com/articles/s41551-020-00633-5',
  },
  {
    label: 'Architecture',
    text: 'Howard, A. et al., \u201cSearching for MobileNetV3\u201d, ICCV 2019',
    href: 'https://arxiv.org/abs/1905.02244',
  },
]

export const SPLIT_RESULTS = [
  { split: 'Train', slices: '13,778', accuracy: '98.70%', loss: '0.0316' },
  { split: 'Validation', slices: '2,951', accuracy: '99.25%', loss: '0.0216' },
  { split: 'Test', slices: '2,956', accuracy: '99.76%', loss: '0.0070' },
] as const

export const TRAINING_SETTINGS = [
  { name: 'Optimizer', value: 'AdamW' },
  { name: 'Learning rate', value: '1e-4' },
  { name: 'Weight decay', value: '1e-4' },
  { name: 'Batch size', value: '16' },
  { name: 'Epochs', value: '25' },
  { name: 'Split', value: 'about 70 / 15 / 15, seed 42' },
  { name: 'Loss', value: 'negative log-likelihood on log-softmax (same as cross-entropy)' },
  { name: 'Hardware', value: 'MacBook Pro M5 Pro, PyTorch MPS' },
] as const
