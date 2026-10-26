import {
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  ShadingType,
  TabStopType,
  TextRun,
} from 'docx'
import { certificationText, contactPrefixSeparator, resume, resumeContactRows, type ResumeEntry } from './resume-content'

const INK = '17171D'
const MUTED = '4A4A55'
const P1 = 'FF4D1C'
const P2 = '2A46FF'
const FONT = 'Arial'

// A4 width (11906 twips) minus 0.5in margins on each side.
const CONTENT_WIDTH = 11906 - 720 * 2
const BODY = 18 // half-points -> 9pt

function sectionHeading(text: string) {
  return new Paragraph({
    spacing: { before: 160, after: 70 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: INK, space: 2 } },
    children: [
      new TextRun({ text: '■ ', color: P1, font: FONT, size: 18 }),
      new TextRun({ text: text.toUpperCase(), bold: true, font: FONT, size: 19, color: INK, characterSpacing: 24 }),
    ],
  })
}

function bullet(text: string) {
  return new Paragraph({
    bullet: { level: 0 },
    spacing: { after: 20 },
    children: [new TextRun({ text, font: FONT, size: BODY, color: INK })],
  })
}

function entryHead(title: string, rest: string, period: string) {
  return new Paragraph({
    spacing: { before: 60, after: 20 },
    tabStops: [{ type: TabStopType.RIGHT, position: CONTENT_WIDTH }],
    children: [
      new TextRun({ text: title, bold: true, font: FONT, size: 19, color: INK }),
      new TextRun({ text: rest, font: FONT, size: BODY, color: MUTED }),
      ...(period ? [new TextRun({ text: `\t${period}`, bold: true, font: FONT, size: 17, color: MUTED })] : []),
    ],
  })
}

function entry(e: ResumeEntry) {
  return [entryHead(e.title, `  |  ${e.org}${e.meta ? `  ·  ${e.meta}` : ''}`, e.period), ...e.bullets.map(bullet)]
}

function link(label: string, href: string) {
  return new ExternalHyperlink({
    link: href,
    children: [new TextRun({ text: label, font: FONT, size: 17, color: INK, underline: {} })],
  })
}

function sep() {
  return new TextRun({ text: '   /   ', bold: true, font: FONT, size: 17, color: P1 })
}

export function buildResumeDocx(siteUrl: string) {
  const contactRows = resumeContactRows(siteUrl).map((row, r) =>
    new Paragraph({
      spacing: { before: r === 0 ? 80 : 20 },
      children: row.flatMap((c, i) => [
        ...(i > 0 ? [sep()] : []),
        ...(c.prefix
          ? [new TextRun({ text: `${c.prefix}${contactPrefixSeparator}`, bold: true, font: FONT, size: 17, color: INK })]
          : []),
        c.href ? link(c.label, c.href) : new TextRun({ text: c.label, font: FONT, size: 17, color: MUTED }),
      ]),
    }),
  )

  const doc = new Document({
    creator: resume.name,
    title: `${resume.name} - Game Designer & Producer Resume`,
    description: 'Game Designer & Producer Resume',
    styles: { default: { document: { run: { font: FONT, size: BODY, color: INK } } } },
    sections: [
      {
        properties: {
          page: {
            size: { width: 11906, height: 16838 },
            margin: { top: 560, bottom: 560, left: 720, right: 720 },
          },
        },
        children: [
          new Paragraph({
            shading: { type: ShadingType.CLEAR, color: 'auto', fill: P1 },
            spacing: { after: 120 },
            children: [new TextRun({ text: ' ', size: 6 })],
          }),
          new Paragraph({
            children: [new TextRun({ text: resume.name.toUpperCase(), bold: true, font: FONT, size: 44, color: INK })],
          }),
          new Paragraph({
            spacing: { before: 40 },
            children: [new TextRun({ text: resume.headline, bold: true, font: FONT, size: 21, color: P2 })],
          }),
          ...contactRows,

          sectionHeading('Professional Summary'),
          new Paragraph({ children: [new TextRun({ text: resume.summary, font: FONT, size: BODY })] }),

          sectionHeading('Core Skills'),
          ...resume.skills.map(
            (g) =>
              new Paragraph({
                spacing: { after: 30 },
                children: [
                  new TextRun({ text: `${g.label}: `, bold: true, font: FONT, size: BODY }),
                  new TextRun({ text: g.items.join(', '), font: FONT, size: BODY }),
                ],
              }),
          ),

          sectionHeading('Professional Experience'),
          ...resume.experience.flatMap(entry),

          sectionHeading('Shipped & Personal Projects'),
          ...resume.projects.flatMap(entry),

          sectionHeading('Education & Certifications'),
          entryHead(
            resume.education.degree,
            `  |  ${resume.education.school}  ·  ${resume.education.grade}`,
            resume.education.period,
          ),
          ...resume.certifications.map(
            (c) =>
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 20 },
                children: [
                  new ExternalHyperlink({
                    link: c.url,
                    children: [new TextRun({ text: certificationText(c), font: FONT, size: BODY, color: INK })],
                  }),
                ],
              }),
          ),
          new Paragraph({
            spacing: { before: 50 },
            children: [
              new TextRun({ text: 'Languages: ', bold: true, font: FONT, size: BODY }),
              new TextRun({ text: resume.languages, font: FONT, size: BODY }),
            ],
          }),
        ],
      },
    ],
  })

  return Packer.toBuffer(doc)
}
