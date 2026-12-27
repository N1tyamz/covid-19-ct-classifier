import Link from 'next/link'

import { CREDITS, DISCLAIMER, NAV_ITEMS } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-viewer text-viewer-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16 lg:py-16">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-7 place-items-center rounded-md font-mono text-[11px] font-medium ring-1 ring-viewer-border"
            >
              CT
            </span>
            <span className="text-sm font-medium tracking-tight">
              COVID-19 CT Scan Classifier
            </span>
          </div>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-viewer-muted">
            A MobileNetV3-Large slice classifier that runs entirely in your
            browser, built as a learning project from an open dataset.
          </p>
        </div>

        <div className="grid gap-10 sm:grid-cols-2">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-viewer-muted">
              Pages
            </h2>
            <ul className="mt-4 space-y-2 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="rounded-sm text-viewer-muted underline-offset-4 outline-none transition-colors hover:text-viewer-foreground hover:underline focus-visible:ring-3 focus-visible:ring-viewer-foreground/40"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.16em] text-viewer-muted">
              Credits
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed">
              {CREDITS.map((credit) => (
                <li key={credit.label} className="text-viewer-muted">
                  <span className="text-viewer-foreground/90">
                    {credit.label}:
                  </span>{' '}
                  {credit.href ? (
                    <a
                      href={credit.href}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-sm underline decoration-viewer-border underline-offset-4 outline-none transition-colors hover:text-viewer-foreground hover:decoration-viewer-foreground focus-visible:ring-3 focus-visible:ring-viewer-foreground/40"
                    >
                      {credit.text}
                    </a>
                  ) : (
                    credit.text
                  )}
                </li>
              ))}
            </ul>
            <Link
              href="/credits"
              className="mt-4 inline-flex rounded-sm text-sm text-viewer-foreground underline decoration-viewer-border underline-offset-4 outline-none transition-colors hover:decoration-viewer-foreground focus-visible:ring-3 focus-visible:ring-viewer-foreground/40"
            >
              Full credits and licences
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-viewer-border">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-5 text-xs text-viewer-muted sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p>{DISCLAIMER}</p>
          <p>Web app by Nityam Jain</p>
        </div>
      </div>
    </footer>
  )
}
