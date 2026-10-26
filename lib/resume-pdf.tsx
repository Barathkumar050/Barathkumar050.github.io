import { Document, Font, Link, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer'
import { certificationText, contactPrefixSeparator, resume, resumeContactRows, type ResumeEntry } from './resume-content'

// Hyphenation splits keywords like "Playtesting" across lines, which hurts ATS parsing.
Font.registerHyphenationCallback((word) => [word])

const ink = '#17171d'
const muted = '#4a4a55'
const p1 = '#ff4d1c'
const p2 = '#2a46ff'

const s = StyleSheet.create({
  page: {
    paddingTop: 27,
    paddingBottom: 20,
    paddingHorizontal: 36,
    fontFamily: 'Helvetica',
    fontSize: 8.9,
    lineHeight: 1.34,
    color: ink,
  },
  band: { position: 'absolute', top: 0, left: 0, right: 0, height: 6, backgroundColor: p1 },
  name: { fontFamily: 'Helvetica-Bold', fontSize: 22, letterSpacing: -0.4, lineHeight: 1.1 },
  headline: { fontFamily: 'Helvetica-Bold', fontSize: 10.5, color: p2, marginTop: 3 },
  contact: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 5, fontSize: 8.6, color: muted },
  link: { color: ink, textDecoration: 'none' },
  contactPrefix: { fontFamily: 'Helvetica-Bold', color: ink },
  contactRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 2, fontSize: 8.6, color: muted },
  sep: { color: p1, fontFamily: 'Helvetica-Bold', marginHorizontal: 6 },
  section: { marginTop: 8 },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 0.9,
    borderBottomColor: ink,
    paddingBottom: 2,
    marginBottom: 4,
  },
  marker: { width: 6, height: 6, backgroundColor: p1, marginRight: 6 },
  headingText: { fontFamily: 'Helvetica-Bold', fontSize: 9.6, letterSpacing: 1.3, textTransform: 'uppercase' },
  bold: { fontFamily: 'Helvetica-Bold' },
  entry: { marginBottom: 4 },
  entryHead: { flexDirection: 'row', justifyContent: 'space-between' },
  entryTitle: { fontFamily: 'Helvetica-Bold', fontSize: 9.4 },
  entryMeta: { color: muted },
  period: { fontFamily: 'Helvetica-Bold', color: muted, fontSize: 8.6 },
  bullet: { flexDirection: 'row', marginTop: 1 },
  dot: { width: 9, color: p1, fontFamily: 'Helvetica-Bold' },
  bulletText: { flex: 1 },
  line: { marginBottom: 2 },
})

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      <View style={s.heading}>
        <View style={s.marker} />
        <Text style={s.headingText}>{title}</Text>
      </View>
      {children}
    </View>
  )
}

function Entry({ e }: { e: ResumeEntry }) {
  return (
    <View style={s.entry} wrap={false}>
      <View style={s.entryHead}>
        <Text>
          <Text style={s.entryTitle}>{e.title}</Text>
          <Text style={s.entryMeta}>{`  |  ${e.org}${e.meta ? `  ·  ${e.meta}` : ''}`}</Text>
        </Text>
        {e.period ? <Text style={s.period}>{e.period}</Text> : null}
      </View>
      {e.bullets.map((b) => (
        <View key={b} style={s.bullet}>
          <Text style={s.dot}>•</Text>
          <Text style={s.bulletText}>{b}</Text>
        </View>
      ))}
    </View>
  )
}

function Sep() {
  return <Text style={s.sep}>/</Text>
}

export function ResumeDocument({ siteUrl }: { siteUrl: string }) {
  const contactRows = resumeContactRows(siteUrl)

  return (
    <Document
      title={`${resume.name} - Game Designer Resume`}
      author={resume.name}
      subject="Game Designer Resume"
      keywords="Game Designer, Systems Design, Level Design, Puzzle Design, Game Design Document, Unity, Unreal Engine 5"
    >
      <Page size="A4" style={s.page}>
        <View style={s.band} fixed />

        <Text style={s.name}>{resume.name.toUpperCase()}</Text>
        <Text style={s.headline}>{resume.headline}</Text>
        {contactRows.map((row, r) => (
          <View key={r} style={r === 0 ? s.contact : s.contactRow}>
            {row.map((c, i) => (
              <View key={c.label} style={{ flexDirection: 'row' }}>
                {i > 0 ? <Sep /> : null}
                {c.prefix ? <Text style={s.contactPrefix}>{`${c.prefix}${contactPrefixSeparator}`}</Text> : null}
                {c.href ? (
                  <Link src={c.href} style={s.link}>
                    {c.label}
                  </Link>
                ) : (
                  <Text>{c.label}</Text>
                )}
              </View>
            ))}
          </View>
        ))}

        <Section title="Professional Summary">
          <Text>{resume.summary}</Text>
        </Section>

        <Section title="Core Skills">
          {resume.skills.map((g) => (
            <Text key={g.label} style={s.line}>
              <Text style={s.bold}>{`${g.label}: `}</Text>
              {g.items.join(', ')}
            </Text>
          ))}
        </Section>

        <Section title="Professional Experience">
          {resume.experience.map((e) => (
            <Entry key={`${e.org}-${e.period}`} e={e} />
          ))}
        </Section>

        <Section title="Shipped & Personal Projects">
          {resume.projects.map((e) => (
            <Entry key={e.title} e={e} />
          ))}
        </Section>

        <Section title="Education & Certifications">
          <View style={s.entryHead}>
            <Text>
              <Text style={s.entryTitle}>{resume.education.degree}</Text>
              <Text style={s.entryMeta}>{`  |  ${resume.education.school}  ·  ${resume.education.grade}`}</Text>
            </Text>
            <Text style={s.period}>{resume.education.period}</Text>
          </View>
        {resume.certifications.map((c) => (
          <View key={c.url} style={s.bullet}>
            <Text style={s.dot}>•</Text>
            <Text style={s.bulletText}>
              <Link src={c.url} style={s.link}>
                {certificationText(c)}
              </Link>
            </Text>
          </View>
        ))}
          <Text style={{ marginTop: 3 }}>
            <Text style={s.bold}>Languages: </Text>
            {resume.languages}
          </Text>
        </Section>
      </Page>
    </Document>
  )
}

export function renderResumePdf(siteUrl: string) {
  return renderToBuffer(<ResumeDocument siteUrl={siteUrl} />)
}
