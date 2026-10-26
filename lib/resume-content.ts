import { certificates, education, profile } from './portfolio-data'

export type ResumeEntry = {
  title: string
  org: string
  meta: string
  period: string
  bullets: string[]
}

export type Certification = {
  name: string
  issuer: string
  date: string
  url: string
}

export function certificationText(c: Certification) {
  return `${c.name} – ${c.issuer}, ${c.date}`
}

export const resumeFileBase = 'Barathkumar-B-Resume'

export type ContactItem = {
  /** Shown before the link, e.g. "LinkedIn" renders as "LinkedIn – linkedin.com/in/…". */
  prefix?: string
  label: string
  href?: string
}

export const contactPrefixSeparator = ' – '

/** Single source for the header contact line in the PDF, Word file and /resume page. */
export function resumeContact(siteUrl: string): ContactItem[] {
  return [
    { label: resume.location },
    { label: resume.phone, href: `tel:${resume.phone.replace(/\s/g, '')}` },
    { label: resume.email, href: `mailto:${resume.email}` },
    { prefix: 'LinkedIn', label: displayUrl(resume.linkedin), href: resume.linkedin },
    { prefix: 'Portfolio', label: displayUrl(siteUrl), href: siteUrl },
    { prefix: 'Games', label: displayUrl(resume.itch), href: resume.itch },
  ]
}

/** Row 1: location, phone, email. Row 2: the labelled links (LinkedIn, Portfolio, Games). */
export function resumeContactRows(siteUrl: string): ContactItem[][] {
  const items = resumeContact(siteUrl)
  return [items.filter((c) => !c.prefix), items.filter((c) => c.prefix)]
}

export const resume = {
  name: profile.name,
  headline: 'GAME DESIGNER & PRODUCER  |  SYSTEMS, LEVEL & PUZZLE DESIGN  |  PRODUCTION',
  location: 'Bangalore, India',
  phone: profile.phone,
  email: profile.email,
  linkedin: profile.linkedin,
  itch: profile.itch,

  summary:
    'Game Designer & Producer with 1+ year of studio and internship experience and five shipped titles, including two Android escape-room games with 110K+ downloads and 4.0 to 4.2 ratings. Specialises in core loops, systems, puzzle and level design, economy balancing and GDDs. Google-certified in Project Management and IBM-certified in AI Product Management: plans scope, milestones and sprints, and drives features from concept to launch in Unity and UE5.',

  skills: [
    {
      label: 'Game Design',
      items: [
        'Systems Design',
        'Core Gameplay Loops',
        'Game Mechanics',
        'Level Design',
        'Puzzle Design',
        'Game Economy & Progression',
        'Difficulty Balancing',
        'Narrative Design',
        'FTUE & Onboarding',
        'Live-Ops & Season Pass Design',
        'UX & HUD Design',
      ],
    },
    {
      label: 'Production',
      items: [
        'Project Planning & Scheduling',
        'Roadmaps & Milestones',
        'Agile / Scrum & Sprint Planning',
        'Backlog Prioritisation',
        'Scope & Risk Management',
        'Stakeholder Communication',
        'Team Coordination',
        'QA & Bug Triage',
        'Release Management',
        'Product Strategy',
        'KPIs & Player Metrics',
      ],
    },
    {
      label: 'Process',
      items: ['GDDs & Feature Specs', 'Flowcharts & Wireframes', 'Rapid Prototyping', 'Playtesting & Feedback Analysis'],
    },
    {
      label: 'Tools',
      items: [
        'Unity',
        'Unreal Engine 5 (Blueprints)',
        'Google Play Console',
        'itch.io',
        'Google Sheets',
        'Miro / draw.io',
        'Jira / Trello',
      ],
    },
  ],

  experience: [
    {
      title: 'Game Designer',
      org: 'HFG Entertainments',
      meta: 'Chennai, India',
      period: 'Nov 2025 – May 2026',
      bullets: [
        'Designed puzzles, level flow and mechanics for two shipped Unity escape-room titles on Google Play (Doom Doors, Prison Out Break) with 110K+ combined downloads and 1,300+ player reviews.',
        'Contributed puzzle and level design to a new 2D side-scroller escape-room game; wrote GDDs and level documents and coordinated with artists, developers and QA to deliver features to spec.',
      ],
    },
    {
      title: 'Game Designer Intern',
      org: 'FlashSkool Edu',
      meta: 'Remote',
      period: 'Oct 2024 – Mar 2025',
      bullets: [
        "Designed core mechanics for an Age of Empires-style RTS set in Chhatrapati Shivaji Maharaj's era, with historically authentic units, resources and battles.",
        'Built narrative-driven levels and prototyped resource, unit and combat systems, balancing them through iterative playtesting.',
      ],
    },
    {
      title: 'Game Designer Intern',
      org: 'Dnnovate Technologies',
      meta: 'Remote',
      period: 'Apr 2023 – Jun 2023',
      bullets: [
        "Designed puzzles and levels for a children's educational math game, refining them from playtest feedback.",
      ],
    },
  ] satisfies ResumeEntry[],

  projects: [
    {
      title: 'Jail Escape: Prison Out Break',
      org: 'HFG Entertainments',
      meta: 'Escape Room  ·  Android',
      period: '100K+ downloads  ·  4.2 rating',
      bullets: [
        'Designed 15 multi-stage levels and 20+ puzzle types around a 6-slot inventory, step-by-step hints and daily coin rewards; shipped in 26 languages with 940+ player reviews.',
      ],
    },
    {
      title: 'Escape Games: Doom Doors',
      org: 'HFG Entertainments',
      meta: 'Escape Room  ·  Android',
      period: '10K+ downloads  ·  4.0 rating',
      bullets: [
        'Designed 25+ doors and 25+ minigame types with anchor-and-feeder puzzle chains, Easy / Timed modes, a 3-star coin economy and a Lucky Spin or Riddle hint choice at likely stall points.',
      ],
    },
    {
      title: 'Motorcycle Company Tycoon',
      org: 'Solo Designer & Developer',
      meta: 'Management Sim  ·  Web (itch.io)',
      period: '',
      bullets: [
        'Eight-decade industry sim balancing Cash, Research, Reputation and Fans across a 69-node tech tree and 6 race series.',
      ],
    },
    {
      title: 'Cosmo Master: Galactic Raiders',
      org: 'Solo Designer & Developer',
      meta: 'Casual Casino / Builder  ·  Web (itch.io)',
      period: '',
      bullets: [
        'Slot-casino and starship-builder hybrid: 40 ship modules drive slot economics; 7-step FTUE, 30-tier season pass.',
      ],
    },
    {
      title: 'Life Story: Ultimate Life Simulator',
      org: 'Solo Designer & Developer',
      meta: 'Life Sim  ·  Web (itch.io)',
      period: '',
      bullets: [
        'Multi-generational life sim: 8 life stages, 300+ branching events, 40+ careers; inheritance makes death a progression beat.',
      ],
    },
    {
      title: 'Unreal Engine 5 & Unity Projects',
      org: 'Personal & Team',
      meta: 'PC',
      period: '',
      bullets: [
        'RoboCop (UE5 narrative FPS), MazeGunner (UE5 TPS), 3D Escape Room (Unity team: level, puzzle & narrative).',
      ],
    },
  ] satisfies ResumeEntry[],

  education: {
    degree: 'B.Sc. Game Design and Development',
    school: `${education.school}, Bangalore`,
    period: 'Aug 2022 – Nov 2025',
    grade: 'CGPA 9.2 / 10',
  },

  certifications: certificates.map(({ title, ...rest }) => ({ name: title, ...rest })) satisfies Certification[],

  languages: 'Tamil (Native), English (Professional), Kannada (Intermediate)',
}

/** "https://www.example.com/" -> "example.com" for compact display. */
export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
}

export const portfolioUrl = 'https://barathportfolio-mauve.vercel.app'
