import { education, profile } from './portfolio-data'

export type ResumeEntry = {
  title: string
  org: string
  meta: string
  period: string
  bullets: string[]
}

export const resumeFileBase = 'Barathkumar-B-Resume'

export const resume = {
  name: profile.name,
  headline: 'Game Designer  |  Systems, Level & Puzzle Design',
  location: 'Bangalore, India',
  phone: profile.phone,
  email: profile.email,
  linkedin: profile.linkedin,
  itch: profile.itch,

  summary:
    'Game Designer with 1+ year of studio and internship experience and five shipped titles on Android (Google Play) and Web (itch.io). Specialises in core gameplay loops, systems design, puzzle and level design, game economy and progression balancing, and production-ready Game Design Documents (GDDs). Takes features from concept and paper prototype through playtesting and tuning to launch in Unity and Unreal Engine 5, working closely with artists, developers and QA.',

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
      label: 'Process',
      items: [
        'Game Design Documents (GDD)',
        'Feature Specifications',
        'Flowcharts & Wireframes',
        'Rapid Prototyping',
        'Playtesting & Feedback Analysis',
        'Agile / Scrum',
        'Cross-functional Collaboration',
        'Project Management',
      ],
    },
    {
      label: 'Tools',
      items: [
        'Unity',
        'Unreal Engine 5 (Blueprints)',
        'HTML5 Web Builds',
        'Google Play Console',
        'itch.io',
        'Google Sheets (balancing)',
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
        'Designed puzzles, level flow and gameplay mechanics for two shipped Android escape-room titles on Google Play, Escape Games: Doom Doors and Jail Escape: Prison Out Break (Unity).',
        'Authored 25+ door puzzle chains and 20+ puzzle types across 15 multi-stage levels, using an anchor-and-feeder puzzle structure to keep progression logical across very different biomes.',
        'Designed dual Easy / Timed difficulty modes, a 3-star rating and coin reward economy, and a Lucky Spin or Riddle hint choice to reduce player drop-off at stall points.',
        'Contributed puzzle and level design to a new 2D side-scroller escape-room game; wrote GDDs and level documents and partnered with artists and developers to implement features to spec.',
      ],
    },
    {
      title: 'Game Designer Intern',
      org: 'FlashSkool Edu',
      meta: 'Remote',
      period: 'Oct 2024 – Mar 2025',
      bullets: [
        "Designed core mechanics for an 18th-century real-time strategy game inspired by Age of Empires, recreating Chhatrapati Shivaji Maharaj's era with historically authentic units, resources and battles.",
        'Built narrative-driven levels and prototyped resource, unit and combat systems; balanced learning goals, strategic depth and player engagement through iterative playtesting.',
      ],
    },
    {
      title: 'Game Designer Intern',
      org: 'Dnnovate Technologies',
      meta: 'Remote',
      period: 'Apr 2023 – Jun 2023',
      bullets: [
        "Designed puzzles and interactive levels for a children's educational math game, turning learning goals into age-appropriate challenges.",
        'Prototyped and refined features from playtest feedback to improve usability, engagement and learning outcomes.',
      ],
    },
  ] satisfies ResumeEntry[],

  projects: [
    {
      title: 'Motorcycle Company Tycoon',
      org: 'Solo Designer & Developer',
      meta: 'Management Sim  ·  Web (itch.io)',
      period: '',
      bullets: [
        'Designed an eight-decade industry simulation balancing four core resources (Cash, Research, Reputation, Fans) across a 69-node tech tree, 11 engine layouts, 9 chassis types, factory scaling and 6 motorsport series, with review scores derived from actual part choices for readable cause and effect.',
      ],
    },
    {
      title: 'Cosmo Master: Galactic Raiders',
      org: 'Solo Designer & Developer',
      meta: 'Casual Casino / Builder  ·  Web (itch.io)',
      period: '',
      bullets: [
        'Designed a slot-casino and starship-builder hybrid where 40 ship modules directly drive slot economics; built a 7-step FTUE, a 30-tier Free / VIP season pass, live events, tournaments and 384 achievements.',
      ],
    },
    {
      title: 'Life Story: Ultimate Life Simulator',
      org: 'Solo Designer & Developer',
      meta: 'Life Sim  ·  Web (itch.io)',
      period: '',
      bullets: [
        'Designed a multi-generational life sim with 8 life stages, 8 core stats, 300+ branching events with delayed consequences and 40+ careers, using inheritance to turn death into a progression beat.',
      ],
    },
    {
      title: 'Unreal Engine 5 & Unity Projects',
      org: 'Personal & Team',
      meta: 'PC',
      period: '',
      bullets: [
        'RoboCop (UE5 narrative FPS), MazeGunner (UE5 third-person shooter), 3D Escape Room (Unity team: level, puzzle & narrative design).',
      ],
    },
  ] satisfies ResumeEntry[],

  education: {
    degree: 'B.Sc. Game Design and Development',
    school: `${education.school}, Bangalore`,
    period: 'Aug 2022 – Nov 2025',
    grade: 'CGPA 9.2 / 10',
  },

  certifications: [
    'Game Design and Principles – CalArts (Coursera), May 2025',
    'Project Management – Google (Coursera), Oct 2025',
  ],

  languages: 'Tamil (Native), English (Professional), Kannada (Intermediate)',
}

/** "https://www.example.com/" -> "example.com" for compact display. */
export function displayUrl(url: string) {
  return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')
}

/**
 * The published portfolio address. On Vercel this is the production domain (a custom domain
 * once one is added); elsewhere it falls back to the host that served the request.
 */
export function resolveSiteUrl(h: Headers) {
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL
  if (production) return `https://${production}`
  const host = h.get('x-forwarded-host') ?? h.get('host') ?? 'localhost:3000'
  const proto = h.get('x-forwarded-proto') ?? (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto}://${host}`
}
