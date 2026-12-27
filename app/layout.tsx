import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { IBM_Plex_Mono, IBM_Plex_Sans } from 'next/font/google'
import { TriangleAlert } from 'lucide-react'

import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { DISCLAIMER, SITE_NAME } from '@/lib/site'
import './globals.css'

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-sans',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    'Drop a chest CT slice and classify it as normal, COVID-19 positive or non-informative in your browser with a MobileNetV3-Large model. Educational project — not a medical device.',
  applicationName: SITE_NAME,
  authors: [{ name: 'Nityam Jain' }],
  creator: 'Nityam Jain',
  keywords: [
    'COVID-19',
    'CT scan',
    'MobileNetV3',
    'ONNX',
    'ONNX Runtime Web',
    'in-browser inference',
    'image classification',
    'educational project',
  ],
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: SITE_NAME,
    description:
      'Classify a chest CT slice in your browser. A MobileNetV3-Large model exported to ONNX, with the probabilities it assigns to normal, COVID-19 positive and non-informative slices.',
    type: 'website',
    siteName: SITE_NAME,
  },
  twitter: {
    card: 'summary',
    title: SITE_NAME,
    description:
      'Classify a chest CT slice in your browser with a MobileNetV3-Large model. Educational project — not a medical device.',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f5f8f8' },
    { media: '(prefers-color-scheme: dark)', color: '#0e1214' },
  ],
}

const themeScript = `(function(){try{var s=localStorage.getItem('theme');var t=s==='dark'||s==='light'?s:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');var d=document.documentElement;d.classList.remove('light','dark');d.classList.add(t);}catch(e){}})();`

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} bg-background`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col bg-background font-sans text-foreground antialiased">
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <SiteHeader />
        <div className="border-b border-border bg-secondary">
          <p className="mx-auto flex max-w-6xl items-start gap-2 px-5 py-2.5 font-mono text-xs leading-relaxed text-secondary-foreground sm:items-center sm:px-8">
            <TriangleAlert
              className="mt-0.5 size-3.5 shrink-0 text-class-covid sm:mt-0"
              aria-hidden="true"
            />
            <span>{DISCLAIMER}</span>
          </p>
        </div>
        <main id="content" className="flex-1">
          {children}
        </main>
        <SiteFooter />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
