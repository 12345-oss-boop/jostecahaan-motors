import type { ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Seo } from '@/components/seo/Seo'
import { Container } from '@/components/ui/Container'

export type LegalSection = { id: string; title: string; body: ReactNode }

type LegalLayoutProps = {
  title: string
  intro: string
  /** "Last updated" text, e.g. "Draft — awaiting review". */
  updated: string
  sections: LegalSection[]
}

/** Shared layout for the Terms of Use and Privacy Policy. */
export function LegalLayout({ title, intro, updated, sections }: LegalLayoutProps) {
  return (
    <>
      <Seo title={title} description={intro} />
      <PageHeader eyebrow="Legal" title={title} intro={intro} />
      <Container className="grid gap-12 py-12 sm:py-16 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <nav aria-label="On this page" className="lg:sticky lg:top-28">
            <p className="eyebrow">On this page</p>
            <ol className="mt-5 space-y-2 text-sm">
              {sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className="text-ivory-muted transition-colors hover:text-ivory"
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <article className="max-w-3xl lg:col-span-9">
          <div
            role="note"
            className="mb-10 border border-gold/30 bg-gold/[0.06] p-5 text-sm leading-relaxed text-ivory-muted"
          >
            <p className="font-semibold text-gold-light">Draft for review — {updated}</p>
            <p className="mt-2">
              This document has been prepared as a starting point and has not been reviewed by a
              lawyer. Items marked <Confirm>like this</Confirm> must be confirmed by JOSTECAHAAN
              MOTORS or its legal adviser before the website goes live.
            </p>
          </div>
          <div className="space-y-12">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-28">
                <h2 className="font-display text-2xl text-ivory sm:text-3xl">
                  {i + 1}. {s.title}
                </h2>
                <div className="legal-body mt-4 space-y-4 text-[0.95rem] leading-relaxed text-ivory-muted [&_a]:text-gold [&_a]:underline [&_a]:decoration-gold/50 [&_a]:underline-offset-4 hover:[&_a]:decoration-gold [&_li]:pl-1 [&_strong]:text-ivory [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </article>
      </Container>
    </>
  )
}

/** Highlights a detail that must be confirmed before launch. */
export function Confirm({ children }: { children: ReactNode }) {
  return (
    <mark className="bg-gold/15 px-1 text-gold-light ring-1 ring-gold/30">
      [To confirm: {children}]
    </mark>
  )
}
