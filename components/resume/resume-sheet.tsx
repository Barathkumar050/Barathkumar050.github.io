import { certificationText, contactPrefixSeparator, resume, resumeContactRows, type ResumeEntry } from '@/lib/resume-content'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-2 border-b border-foreground pb-1 text-xs font-bold uppercase tracking-[0.18em]">
        <span className="size-2 bg-primary" aria-hidden />
        {title}
      </h2>
      {children}
    </section>
  )
}

function Entry({ e }: { e: ResumeEntry }) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex flex-col justify-between gap-x-4 sm:flex-row sm:items-baseline">
        <p>
          <span className="font-semibold">{e.title}</span>
          <span className="text-muted-foreground">{`  |  ${e.org}${e.meta ? `  ·  ${e.meta}` : ''}`}</span>
        </p>
        {e.period ? <p className="shrink-0 text-xs font-semibold text-muted-foreground">{e.period}</p> : null}
      </div>
      {e.bullets.length > 0 ? (
        <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-primary">
          {e.bullets.map((b) => (
            <li key={b} className="text-pretty">
              {b}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}

export function ResumeSheet({ siteUrl }: { siteUrl: string }) {
  const contactRows = resumeContactRows(siteUrl)

  return (
    <article className="ink-card relative flex flex-col gap-6 overflow-hidden px-6 pt-10 pb-8 text-sm leading-relaxed md:px-12 md:pt-12 md:pb-10">
      <div className="absolute inset-x-0 top-0 h-2 bg-primary" aria-hidden />

      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">{resume.name.toUpperCase()}</h1>
        <p className="font-semibold text-foreground">{resume.headline}</p>
        <div className="flex flex-col gap-1">
          {contactRows.map((row, r) => (
            <ul key={r} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              {row.map((c, i) => (
                <li key={c.label} className="flex items-center gap-2">
                  {i > 0 ? (
                    <span className="font-bold text-primary" aria-hidden>
                      /
                    </span>
                  ) : null}
                  <span>
                    {c.prefix ? (
                      <span className="font-semibold text-foreground">{`${c.prefix}${contactPrefixSeparator}`}</span>
                    ) : null}
                    {c.href ? (
                      <a href={c.href} className="text-foreground underline-offset-2 hover:underline">
                        {c.label}
                      </a>
                    ) : (
                      c.label
                    )}
                  </span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </header>

      <Section title="Professional Summary">
        <p className="text-pretty">{resume.summary}</p>
      </Section>

      <Section title="Core Skills">
        {resume.skills.map((g) => (
          <p key={g.label} className="text-pretty">
            <span className="font-semibold">{`${g.label}: `}</span>
            {g.items.join(', ')}
          </p>
        ))}
      </Section>

      <Section title="Professional Experience">
        <div className="flex flex-col gap-4">
          {resume.experience.map((e) => (
            <Entry key={`${e.org}-${e.period}`} e={e} />
          ))}
        </div>
      </Section>

      <Section title="Shipped & Personal Projects">
        <div className="flex flex-col gap-3">
          {resume.projects.map((e) => (
            <Entry key={e.title} e={e} />
          ))}
        </div>
      </Section>

      <Section title="Education & Certifications">
        <Entry
          e={{
            title: resume.education.degree,
            org: resume.education.school,
            meta: resume.education.grade,
            period: resume.education.period,
            bullets: [],
          }}
        />
        <ul className="flex list-disc flex-col gap-1 pl-5 marker:text-primary">
          {resume.certifications.map((c) => (
            <li key={c.url}>
              <a
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-2 hover:text-primary hover:underline"
              >
                {certificationText(c)}
                <span className="sr-only"> (opens verification on Coursera)</span>
              </a>
            </li>
          ))}
        </ul>
        <p>
          <span className="font-semibold">Languages: </span>
          {resume.languages}
        </p>
      </Section>
    </article>
  )
}
