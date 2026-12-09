import { asset, siteUrl } from './site'

export const profile = {
  name: 'Barathkumar B',
  shortName: 'BBK',
  role: 'Game Designer',
  location: 'Bangalore, Karnataka, India',
  email: 'barathkumarbbk5@gmail.com',
  phone: '+91 93808 30442',
  linkedin: 'https://www.linkedin.com/in/barathkumarbbk',
  artstation: 'https://www.artstation.com/bbk_005',
  website: siteUrl,
  itch: 'https://faircow.itch.io',
  resumeUrl: asset('/resume'),
  summary:
    'Game Designer focused on crafting engaging player experiences, from core mechanics to final implementation. Experienced in feature design, gameplay systems, and translating creative ideas into clear, actionable designs. Passionate about building immersive worlds, refining player journeys, and delivering polished, player-centric experiences.',
}

export type ProjectCategory = 'Shipped' | 'Personal' | 'Group'
export type Platform = 'Web' | 'Android' | 'PC'

export type Project = {
  slug: string
  title: string
  subtitle: string
  tagline: string
  category: ProjectCategory
  genre: string
  engine: string
  platforms: Platform[]
  role: string
  period?: string
  team: string
  cover: string
  screenshots: { src: string; alt: string }[]
  /** Omit when there is no gameplay video; the Gameplay section is then left out. */
  youtubeId?: string
  playUrl?: string
  playLabel?: string
  /** Text GDDs are rendered in the in-page reader; PDF GDDs are embedded from a URL. */
  gdd?: { kind: 'text'; file: string } | { kind: 'pdf'; url: string }
  /** Player-one orange or player-two blue. */
  accent: 'p1' | 'p2'
  overview: string[]
  coreLoop: { title: string; body: string }[]
  features: { title: string; body: string }[]
  designNotes: string[]
  stats: { label: string; value: string }[]
  /** Live Google Play listing numbers, shown on the card and project header. */
  store?: { rating: string; reviews: string; downloads: string }
}

/** Google Drive's embeddable viewer for a publicly shared PDF. */
const driveGdd = (fileId: string) => ({ kind: 'pdf' as const, url: `https://drive.google.com/file/d/${fileId}/preview` })

const projectEntries: Project[] = [
  {
    slug: 'motorcycle-company-tycoon',
    title: 'Motorcycle Company Tycoon',
    subtitle: 'Motorcycle Company Simulator',
    tagline: 'Build engines. Sculpt iconic motorcycles. Conquer the global market, 1960 to 2040.',
    category: 'Shipped',
    genre: 'Management / Engineering Sim',
    engine: 'Web (HTML5)',
    platforms: ['Web'],
    role: 'Solo designer & developer',
    team: 'Solo',
    cover: '/covers/motorcycle-company-tycoon.webp',
    screenshots: [
      { src: '/screens/mct-1.webp', alt: 'Motorcycle Company Tycoon title screen with a green cafe racer and the main menu' },
      { src: '/screens/mct-2.webp', alt: 'BONDA company menu showing production, marketing, research, factory, finance and racing tiles' },
      { src: '/screens/mct-3.webp', alt: 'New Bike Project 3D studio: choosing an engine platform and bike category for the Zip 450 scooter' },
      { src: '/screens/mct-4.webp', alt: 'New Bike Project CAD view with wheels and tyres selection and the live overall rating panel' },
      { src: '/screens/mct-5.webp', alt: 'Engine research tech tree with 22 engine technologies from 1960 to 2006' },
    ],
    youtubeId: '6WxCPphAGGI',
    playUrl: 'https://faircow.itch.io/motorcycle-company-tycoon',
    playLabel: 'Play on itch.io',
    gdd: driveGdd('1qWYKuYa-RvodIwTRjNKa7MPBM5ObK7Dx'),
    accent: 'p1',
    overview: [
      'Motorcycle Company Tycoon is a deep industrial management, engineering, and motorsport simulation spanning eight decades of two-wheeled history. Starting in a humble 1960s workshop with seed capital, a handful of engineers, and a single assembly line, the player designs groundbreaking engines, crafts motorcycles in a 2D and 3D Design Studio, manages high-volume manufacturing, hosts launch presentations, and leads a factory racing team to Grand Prix glory.',
      'The game balances four core resources, Cash, Research Points, Company Reputation, and Fans, across a 69-node historical tech tree, a factory system scaling to 24 production lines and five regional plants, and a motorsport division with six race series.',
    ],
    coreLoop: [
      {
        title: 'Engineer custom motors',
        body: 'Choose a layout (Single, Parallel-Twin, V-Twin, Inline-3, Inline-4, Boxer, V4, Rotary, Hybrid, Hydrogen or Electric), stroke cycle, cooling, valvetrain and fuel delivery. Tune bore, stroke and RPM limiters on a live dyno while earning Research Points and Fans for every validated motor.',
      },
      {
        title: 'Sculpt bikes in the Design Studio',
        body: 'Pair a motor with one of nine chassis categories, then pick frames, forks, suspension, brakes, wheels, tyres, fairings and seven exhaust systems, each with procedural acoustic exhaust synthesis. Inspect the build in 2D, CAD blueprint, or interactive 3D with exploded views.',
      },
      {
        title: 'Schedule production & read demand',
        body: 'Review Reputation, Fans, Brand Value and real-time Vehicle Demand, set a retail price, choose a batch size, and earn live R&D telemetry along the assembly line.',
      },
      {
        title: 'Host a 90% launch presentation',
        body: 'Decide between a Showroom Preview, National Motor Expo or World Premiere Keynote. Each tier trades cost against Fans, Brand Value, Reputation and Demand bonuses.',
      },
      {
        title: 'Release, get reviewed, market, repeat',
        body: 'Four fan and press reviewers score the bike across seven axes. Launch a 1 to 30 country marketing campaign, then reinvest Cash and RP into the tech tree and start the next model.',
      },
    ],
    features: [
      { title: '4 core resources', body: 'Cash, Research Points, Company Reputation (0 to 100) and Fans, all balanced from a single command bar.' },
      { title: 'Procedural dyno & exhaust audio', body: 'Hear the difference between a thumping 2-stroke single, a rumbling V-Twin cruiser and a screaming 14,000 RPM Inline-4.' },
      { title: 'Factory & regional plants', body: 'Up to 24 automated lines, Robotic Welding and Digital Factory tiers, headcount and QC, and plants across five regions to beat import tariffs.' },
      { title: 'Motorsport division', body: 'Club, National, World Superbike, Endurance, Rally and Isle of Man TT. Scout 17-year-old prodigies, sign title sponsors, tune tyres and gearing for race-day weather.' },
      { title: 'Finance, licensing & IPO', body: 'License engines for royalties, acquire struggling rivals as subsidiaries, or take the company public.' },
      { title: '5 historical scenarios', body: 'Curated challenges such as the 1973 Oil Crisis, plus five studio themes and four motorsport UI font styles.' },
    ],
    designNotes: [
      'Every system feeds the next: validated engines produce RP, RP unlocks tech, tech raises review scores, scores raise demand, demand funds the next engine. The loop is readable from the main menu tiles alone.',
      'Review scores are generated from the actual part choices on the bike, so the player can trace a weak Comfort rating back to a specific suspension decision.',
      'The 69-technology tree is laid out chronologically so the player feels history arriving rather than a shopping list.',
    ],
    stats: [
      { label: 'Decades simulated', value: '8' },
      { label: 'Technologies', value: '69+' },
      { label: 'Engine layouts', value: '11' },
      { label: 'Chassis types', value: '9' },
    ],
  },
  {
    slug: 'cosmo-master',
    title: 'Cosmo Master',
    subtitle: 'Galactic Raiders',
    tagline: 'Spin the quantum reels. Build modular starships. Raid rival syndicates across 12 sectors.',
    category: 'Shipped',
    genre: 'Casual Casino / Builder',
    engine: 'Web (HTML5)',
    platforms: ['Web'],
    role: 'Solo designer & developer',
    team: 'Solo',
    cover: '/covers/cosmo-master.webp',
    screenshots: [
      { src: '/screens/cosmo-1.webp', alt: 'Cosmo Master main menu with neon buttons on a starfield' },
      { src: '/screens/cosmo-2.webp', alt: 'Quantum Drive Spinner slot screen with energy, bet multipliers and the Spin button' },
      { src: '/screens/cosmo-3.webp', alt: 'Spaceship Construction Yard showing the Starhopper Corvette and ship module upgrades' },
      { src: '/screens/cosmo-4.webp', alt: 'Cosmic Season Pass with the Command Missions Hub and daily bonus chest' },
      { src: '/screens/cosmo-5.webp', alt: 'Season pass tier rewards comparing Free and VIP tracks' },
      { src: '/screens/cosmo-6.webp', alt: 'Tournaments and Operations screen with Bronze to Diamond division milestones' },
    ],
    youtubeId: 'ZLfOssJ8pM0',
    playUrl: 'https://faircow.itch.io/cosmo-master',
    playLabel: 'Play on itch.io',
    gdd: driveGdd('1CBlN5eLmRXNPi7KaQP_i4hpjp5tgyCVu'),
    accent: 'p2',
    overview: [
      'Cosmo Master: Galactic Raiders is a high-energy sci-fi casual slot casino and infinite modular starship builder. The player commands the Quantum Drive Spinner, aligns cosmic symbols to amass Plasma Credits, constructs 25-star warships in an orbital drydock, and launches ion cannon strikes and vault breaches against rival syndicate commanders.',
      'Unlike casual casino games where building is cosmetic, every module upgraded in the shipyard directly powers the slot machine: unlocking up to 50x bet multipliers, expanding energy to 150 spins, fortifying up to five Holo-Shields, harvesting 2,000+ credits per second while idle, and boosting raid plunder by up to 300%.',
    ],
    coreLoop: [
      { title: 'Spin the 3-reel Quantum Drive', body: 'Spend Energy Spins at a chosen multiplier (1x to 50x) with optional Turbo and Auto modes.' },
      { title: 'Trigger payouts & minigames', body: 'Credit Ingots, Energy Cores, Holo-Shields, Orbital Strike, Cosmic Heist, Event Tickets, and the Lucky Seven 350,000x Supernova Jackpot.' },
      { title: 'Build five starship modules', body: 'Upgrade Command Bridge, Warp Propulsion, Deflector Shields, Mining Harvester and Orbital Weapons from Star 1 to Star 5.' },
      { title: 'Execute the 25-star Hyperspace Warp', body: 'Completing all 25 stars awards free spins, credits, trophies and crowns, and docks the next generation of warship.' },
    ],
    features: [
      { title: 'Guided 7-step FTUE', body: 'HELIX-9 NAV-AI walks new commanders through a hyperspace intro, ship commissioning, mission briefing and a spotlight tutorial.' },
      { title: '8 ship classes, 4 Mythic Arks, 40 modules', body: 'From the Starhopper Corvette to the Galactic Dyson Flagship, plus infinite procedural Mk-II+ scaling.' },
      { title: '12 galactic sectors', body: 'An interactive star map from Solar Frontier through Black Hole Zone to the Omni-Void Threshold.' },
      { title: 'Tactical subsystem attacks', body: 'Choose which rival module to bombard: siphon credits, steal shields, rupture a warp core for free spins, or demolish weapons.' },
      { title: 'Events, tournaments & season pass', body: 'Eight live events, 48h Supernova Tournaments and a 30-tier Free & VIP Cosmic Pass across six seasons.' },
      { title: 'Clans, arenas, cosmetics', body: 'Clan HQ buffs, six Trophy Road arenas, 141 cosmetics and 384 achievements.' },
    ],
    designNotes: [
      'The central design bet: make the builder mechanically load-bearing. Each star upgraded changes slot economics, so progression is felt in the core action rather than just displayed.',
      'Symbol outcomes were tuned so that defensive results (shields) and offensive results (strikes, heists) interleave with pure payouts, keeping PvP tension inside a single-player spin.',
      'Portrait, one-handed layout with five persistent tabs so every system is one tap from the spinner.',
    ],
    stats: [
      { label: 'Galactic sectors', value: '12' },
      { label: 'Ship modules', value: '40' },
      { label: 'Cosmetics', value: '141' },
      { label: 'Achievements', value: '384' },
    ],
  },
  {
    slug: 'life-story',
    title: 'Life Story',
    subtitle: 'Ultimate Life Simulator',
    tagline: 'Live any life from birth to 100+. Build a multi-generational dynasty. Forge your legacy.',
    category: 'Shipped',
    genre: 'Text-driven Life Sim',
    engine: 'Web (HTML5)',
    platforms: ['Web'],
    role: 'Solo designer & developer',
    team: 'Solo',
    cover: '/covers/life-story.webp',
    screenshots: [
      { src: '/screens/life-1.webp', alt: 'LifeStory title screen over a night city skyline with Continue, New Random Life and Create Custom Character' },
      { src: '/screens/life-2.webp', alt: 'Life Chronicle feed for Dakota Lee at age 89 with happiness, health, smarts and looks bars' },
      { src: '/screens/life-3.webp', alt: 'Hall of Life Milestones showing Graduation, Marriage, First Child and First House pillars' },
      { src: '/screens/life-4.webp', alt: 'Relationships and Family Dynasty screen listing friends, romance, rivals and family' },
      { src: '/screens/life-5.webp', alt: 'Career and Job Board with salary multipliers and 29 job openings' },
      { src: '/screens/life-6.webp', alt: 'Invest screen with simulated market conditions, portfolio summary and the stock exchange' },
      { src: '/screens/life-7.webp', alt: 'Settings screen with the procedural soundtrack studio, save slots and diagnostics' },
    ],
    youtubeId: '-j9zox_4kqs',
    playUrl: 'https://faircow.itch.io/life-story-ultimate-life-simulator',
    playLabel: 'Play on itch.io',
    gdd: driveGdd('1ZeEWghQdfp5TEe8J6aZYADgWEY75qS3m'),
    accent: 'p1',
    overview: [
      'LifeStory is a deep, text-driven life simulation and dynasty builder where every decision shapes a character from infancy to old age. Born into a procedurally generated family in one of ten countries, the player controls education, career, startups, real estate, stock and crypto trades, relationships, medical care and underworld schemes, before passing the fortune and family tree to a child to continue across endless generations.',
    ],
    coreLoop: [
      { title: 'Age year by year', body: 'Eight life stages from Infancy to Senior, with automatic annual resolution of salaries, progressive taxes, living costs, mortgages, rent and market returns.' },
      { title: 'Manage 8 core statistics', body: 'Health, Happiness, Smarts, Looks, Fitness, Stress, Reputation and Karma, plus hidden attributes, across 300+ branching events with stat checks and long-term consequences.' },
      { title: 'Study, work, invest & rule', body: 'Earn degrees, climb 40+ career ladders or launch a startup, buy property and supercars, or risk prison in a bank heist.' },
      { title: 'Pass the torch', body: 'Review the tombstone, net worth and life ribbon, then pick a surviving child to inherit the estate in Generation 2, 3 and beyond.' },
    ],
    features: [
      { title: 'Education & postgrad', body: 'Nine university majors plus Medical School, Law School, MBA and trade apprenticeships with scholarships or loans.' },
      { title: '40+ careers', body: 'Tech, Healthcare, Legal, Finance, Trades, Public Safety and Entertainment, with effort, overtime, raises, promotions and pensions.' },
      { title: 'Startups & buyouts', body: 'Found a business, hire and downsize, allocate R&D, run marketing, and sell in a multi-million acquisition.' },
      { title: 'Real estate & live markets', body: 'Landlord mechanics plus an S&P index, corporate stocks and BTC/ETH with live fluctuating tickers.' },
      { title: 'Crime & prison breakout', body: 'A playable Prison Breakout grid puzzle minigame where the player outmanoeuvres patrolling guards.' },
      { title: 'Casino blackjack & medical', body: 'An interactive blackjack table with 3:2 naturals, and a full health system with GP visits, specialists and therapy.' },
    ],
    designNotes: [
      'Event writing uses stat gates and delayed consequences so early-life choices echo decades later without the player being told so explicitly.',
      'Generational inheritance turns death into a progression beat rather than a fail state, which keeps long sessions emotionally sustainable.',
    ],
    stats: [
      { label: 'Life stages', value: '8' },
      { label: 'Branching events', value: '300+' },
      { label: 'Careers', value: '40+' },
      { label: 'Countries', value: '10' },
    ],
  },
  {
    slug: 'doom-doors',
    title: 'Escape Games: Doom Doors',
    subtitle: 'HFG Entertainments',
    tagline: 'Trapped inside a video game, a teenage prodigy must survive 25+ doors to get home.',
    category: 'Shipped',
    genre: 'Escape Room / Puzzle',
    engine: 'Unity',
    platforms: ['Android'],
    role: 'Game Designer (puzzle design, level flow, mechanics)',
    period: 'Nov 2025 - May 2026',
    team: 'Studio team at HFG Entertainments',
    cover: '/covers/doom-doors.webp',
    screenshots: [],
    youtubeId: '7nq4bCXp5SU',
    playUrl: 'https://play.google.com/store/apps/details?id=com.HFG.doomdoors',
    playLabel: 'Get it on Google Play',
    gdd: driveGdd('1R-K1TujTRiMhIlPyDOFO6DEcH-oc-ZsG'),
    accent: 'p2',
    overview: [
      'Cyril, a teenage gaming prodigy, boots up a new release and is pulled through a swirling blue vortex into the game itself. A red-eyed hooded entity known as the Evil Voice issues an ultimatum: "Escape if you can, kid." Every stage is built around unlocking a sequence of mysterious doors. Choosing the wrong one can unleash wraiths, zombies, mummies and grim reapers, while solving the room opens a portal to the next dimension.',
      'Because Cyril is trapped inside a video game, the 25+ doors transport him across drastically different biomes rather than a single building: a shadowy brick dungeon, a house where three children hang in a suspended cage, a submerged bunker with sharks past biometric vault windows, and an Egyptian tomb lined with Anubis statues.',
    ],
    coreLoop: [
      { title: 'Choose a difficulty', body: 'Easy Mode for unhurried solving, or Hard Mode with a strict countdown where "if you don\'t finish it on time, the doom will strike you".' },
      { title: 'Explore & gather', body: 'Horizontal swipe-to-pan rooms, a curved arc inventory wheel, a task clipboard, a lightbulb hint and a top-right timer and completion gauge.' },
      { title: 'Lucky Spin or Riddle', body: 'When hunting hidden components, choose to spin a wheel or answer a multiple-choice riddle to reveal the item.' },
      { title: 'Solve the contraption, clear the door', body: 'Valve routing, wire splicing, fingerprint scanners, rotary locks and sliding tiles. Clearing a door awards up to 3 stars and a coin payout boosted by an arcade multiplier.' },
    ],
    features: [
      { title: '25+ logic & mechanical minigames', body: 'Environmental clue-gathering combined with hands-on contraptions.' },
      { title: 'Shifting multi-room biomes', body: 'Dungeon, haunted house, underwater bunker, pharaoh\'s tomb and more.' },
      { title: 'Dual difficulty', body: 'A single room layout tuned for both relaxed and timed play.' },
      { title: 'Radial inventory HUD', body: 'A bottom-left arc inventory keeps the play area clear on phones.' },
    ],
    designNotes: [
      'Puzzle chains were authored so each room has one "anchor" contraption and two or three feeder puzzles, keeping flow legible even in biomes with very different visual language.',
      'The Lucky Spin / Riddle fork gives players a choice between luck and knowledge at the moments most likely to stall them.',
    ],
    stats: [
      { label: 'Doors', value: '25+' },
      { label: 'Minigame types', value: '25+' },
      { label: 'Difficulty modes', value: '2' },
      { label: 'Stars per door', value: '3' },
    ],
    store: { rating: '4.0', reviews: '366', downloads: '10K+' },
  },
  {
    slug: 'prison-outbreak',
    title: 'Jail Escape: Prison Out Break',
    subtitle: 'HFG Entertainments',
    tagline: 'An undercover officer in an orange jumpsuit must dismantle a syndicate from the inside.',
    category: 'Shipped',
    genre: 'Escape Room / Stealth Puzzle',
    engine: 'Unity',
    platforms: ['Android'],
    role: 'Game Designer (puzzle design, level flow, mechanics)',
    period: 'Nov 2025 - May 2026',
    team: 'Studio team at HFG Entertainments',
    cover: '/covers/prison-outbreak.webp',
    screenshots: [],
    youtubeId: 'm9e00JspWMM',
    playUrl: 'https://play.google.com/store/apps/details?id=com.hfg.PrisonoutBreak',
    playLabel: 'Get it on Google Play',
    gdd: driveGdd('1yZL13HIBbHh7UlaLFQ7QMcw0-tg24Pdv'),
    accent: 'p1',
    overview: [
      'Unlike traditional prison-break games, the player is a dedicated undercover police officer who infiltrates a maximum-security penitentiary to investigate an illegal smuggling and weapons syndicate operating from inside. Starting in Cell Block A, the officer breaks out of his own cell, subdues hostile cellmates, reads codes off a guard\'s collar with binoculars, and steals a uniform to move through restricted wings.',
      'Across the campaign he uncovers access codes in the cafeteria, finds crates of weaponry in the parking bay, switches cells to maintain his disguise, and is forced to blow his cover to rescue a correctional officer, exposing an assassination plot that leads to night infiltrations, rooftop rappelling under helicopter searchlights and armed confrontations.',
    ],
    coreLoop: [
      { title: 'Infiltrate a zone', body: 'Each of 15 levels spans interconnected prison areas: cell blocks, guard towers, evidence lockers, sewers and laser-guarded vaults.' },
      { title: 'Craft, sneak, observe', body: 'Assemble makeshift tools, toss smoke grenades to blind guards, operate surveillance monitors.' },
      { title: 'Crack the lock', body: 'Rotary circuit-path locks, frequency tuners, digital keypads and hidden-object assembly challenges across 20+ puzzle types.' },
      { title: 'Escalate', body: 'First-person revolver and sniper sequences as the cover story collapses and the syndicate fights back.' },
    ],
    features: [
      { title: '15 multi-stage levels', body: 'Interconnected zones tracked by an interactive map pin.' },
      { title: '20+ puzzle types', body: 'Mechanical, electronic and observational puzzles layered with stealth gadgets.' },
      { title: 'Streamlined tactical HUD', body: 'Vertical 6-slot inventory, map pin, timer and progress bar, task & hint panel.' },
      { title: 'Global accessibility', body: 'Offline and online play, daily coin rewards, step-by-step hints, 26 languages.' },
    ],
    designNotes: [
      'The undercover premise reframes classic escape verbs (saw bars, pick locks) as espionage, which let the team introduce gadgets like smoke grenades without breaking genre expectations.',
      'Levels alternate between quiet investigation and loud set-pieces so the 15-level arc has a clear tension curve.',
    ],
    stats: [
      { label: 'Levels', value: '15' },
      { label: 'Puzzle types', value: '20+' },
      { label: 'Languages', value: '26' },
      { label: 'Inventory slots', value: '6' },
    ],
    store: { rating: '4.2', reviews: '940', downloads: '100K+' },
  },
  {
    slug: 'mission-wildlife',
    title: 'Mission Wildlife: Zoo Safari',
    subtitle: 'HFG Entertainments',
    tagline: 'Renovate a run-down zoo, care for its animals and solve 70+ puzzles across 25 levels.',
    category: 'Shipped',
    genre: 'Escape / Renovation Puzzle',
    engine: 'Unity',
    platforms: ['Android'],
    role: 'Game Designer (puzzle design, level flow, mechanics)',
    period: 'Released Jul 2026',
    team: 'Studio team at HFG Entertainments',
    cover: '/covers/mission-wildlife.webp',
    screenshots: [
      { src: '/screens/wildlife-1.webp', alt: 'Renovate Now: a derelict zoo plaza shown before and after renovation, with the zoo keeper in the foreground' },
      { src: '/screens/wildlife-2.webp', alt: 'Feed Animal: two otters by a river with a bucket, a fish and a ball to choose from' },
      { src: '/screens/wildlife-3.webp', alt: 'Rescue Animals: a fox and her cub trapped in a muddy burrow, then safe in a sunny meadow' },
      { src: '/screens/wildlife-4.webp', alt: 'Engaging Puzzles: an aquarium keeper with an octopus, turtle and dolphin beside a grid puzzle and a pipe puzzle' },
      { src: '/screens/wildlife-5.webp', alt: 'Logic Minigames: a desert keeper with a camel next to a board puzzle, a pond puzzle and a tree-climbing puzzle' },
      { src: '/screens/wildlife-6.webp', alt: 'Grow Wildlife: the zoo map with ostrich, giraffe, zebra and rhino enclosures and an Unlock More Levels sign' },
      { src: '/screens/wildlife-7.webp', alt: 'Match-3 Puzzle: a match-3 board of animal tiles with a Reward 25 counter' },
    ],
    playUrl: 'https://play.google.com/store/apps/details?id=com.HFG.Missionworldlife',
    playLabel: 'Get it on Google Play',
    accent: 'p2',
    overview: [
      'Mission Wildlife: Zoo Safari casts the player as the keeper of a run-down zoo. Each of its 25 levels is a point-and-click scene where the daily routine (cleaning enclosures, repairing damaged areas, feeding animals and birds on time, treating the sick and injured) is played out through hidden-object searches and hands-on puzzle mechanisms.',
      'Solving a scene restores its habitat, so progress is visible as a before-and-after: a derelict enclosure turns into a working one. Around that sit match-3 boards, 30+ minigames and 70+ logic puzzles, with step-by-step hints and walkthrough videos for players who stall.',
    ],
    coreLoop: [
      { title: 'Enter an enclosure', body: 'Each of the 25 levels is a point-and-click scene built around one part of the zoo that needs cleaning, repair or care.' },
      { title: 'Find what the job needs', body: 'Search hidden-object scenes for tools, food and parts, and read the environment for clues.' },
      { title: 'Work the mechanism', body: 'Rotate gears, shift levers, slide tiles, turn dials and crack codes. Match-3 boards and minigames break up the logic puzzles.' },
      { title: 'Feed, treat, renovate', body: 'Use what was found to feed the animals, treat the sick and injured and restore the habitat, then move on to the next enclosure.' },
    ],
    features: [
      { title: '25 zoo escape levels', body: 'Point-and-click adventure levels themed around the enclosures and the animals that live in them.' },
      { title: '70+ logic puzzles', body: 'Gears, levers, sliding tiles, rotating dials, locks, symbols and code-breaking mechanisms.' },
      { title: '30+ minigames', body: 'Interactive minigames, including match-3 boards and hidden-object scenes.' },
      { title: 'Renovation & decoration', body: 'Repair the zoo and personalise it with a range of decorations.' },
      { title: 'Hints & walkthroughs', body: 'Step-by-step hints and puzzle walkthrough videos for when a mechanism does not click.' },
      { title: '26 languages, synced progress', body: 'Localised into 26 languages, with progress synced across devices.' },
    ],
    designNotes: [],
    stats: [
      { label: 'Levels', value: '25' },
      { label: 'Logic puzzles', value: '70+' },
      { label: 'Minigames', value: '30+' },
      { label: 'Languages', value: '26' },
    ],
    store: { rating: '4.7', reviews: '193', downloads: '10K+' },
  },
  {
    slug: 'robocop',
    title: 'RoboCop',
    subtitle: 'Unreal Engine 5 FPS',
    tagline: 'A narrative-driven first-person shooter set in a sci-fi research facility.',
    category: 'Personal',
    genre: 'First-Person Shooter',
    engine: 'Unreal Engine 5',
    platforms: ['PC'],
    role: 'Solo designer & developer',
    period: 'May 2023 - Jul 2023',
    team: 'Solo',
    cover: '/covers/robocop.webp',
    screenshots: [],
    youtubeId: '95hSq-EktX0',
    accent: 'p2',
    overview: [
      'Developed RoboCop, a first-person shooter in Unreal Engine 5 set in a sci-fi research facility. Designed the core gameplay loop, combat systems, AI encounters and level layouts, delivering an immersive, narrative-driven FPS with responsive shooting, atmospheric environments and polished end-to-end execution.',
    ],
    coreLoop: [
      { title: 'Advance through the facility', body: 'Linear level layouts with branching rooms that reward exploration with ammo and story.' },
      { title: 'Engage AI encounters', body: 'Combat arenas designed around cover, sightlines and enemy approach vectors.' },
      { title: 'Uncover the narrative', body: 'Environmental storytelling and scripted beats pace the shooting.' },
    ],
    features: [
      { title: 'Responsive shooting', body: 'Weapon feel tuned through recoil, hit feedback and audio layering.' },
      { title: 'AI encounter design', body: 'Enemy behaviour trees authored to create readable, escalating fights.' },
      { title: 'Atmospheric environments', body: 'Lighting and set dressing built in UE5 to sell a research facility under siege.' },
    ],
    designNotes: [
      'First complete end-to-end project: concept, blockout, scripting, AI, lighting and polish.',
    ],
    stats: [
      { label: 'Engine', value: 'UE5' },
      { label: 'Perspective', value: 'FPS' },
      { label: 'Duration', value: '3 mo' },
      { label: 'Team', value: 'Solo' },
    ],
  },
  {
    slug: 'maze-gunner',
    title: 'MazeGunner',
    subtitle: 'Unreal Engine 5 TPS',
    tagline: 'Fast-paced third-person combat meets maze navigation.',
    category: 'Personal',
    genre: 'Third-Person Shooter',
    engine: 'Unreal Engine 5',
    platforms: ['PC'],
    role: 'Solo designer & developer',
    period: 'Dec 2023 - Jul 2024',
    team: 'Solo',
    cover: '/covers/maze-gunner.webp',
    screenshots: [],
    youtubeId: 'xmFe30ME7Gc',
    accent: 'p1',
    overview: [
      'Independently developed MazeGunner, a 3D third-person shooter in Unreal Engine 5 combining fast-paced combat with maze navigation. Designed mechanics, enemy AI, UI and levels emphasising exploration, tactical positioning and smooth performance through optimised lighting, audio and gameplay systems.',
    ],
    coreLoop: [
      { title: 'Navigate the maze', body: 'Maze layouts designed so the player must read the space, not just the minimap.' },
      { title: 'Fight for position', body: 'Corridors and junctions become tactical choke points; enemy AI patrols and flanks.' },
      { title: 'Push to the exit', body: 'Escalating enemy density and shrinking safe routes drive urgency.' },
    ],
    features: [
      { title: 'Enemy AI', body: 'Patrol, chase and flank behaviours tuned to the maze geometry.' },
      { title: 'Custom UI', body: 'HUD and menus built to stay readable during fast movement.' },
      { title: 'Performance-first', body: 'Optimised lighting and audio to hold a smooth frame rate across the maze.' },
    ],
    designNotes: [
      'The maze is the enemy as much as the AI. Dead ends and loops were balanced so getting lost is tense but recoverable.',
    ],
    stats: [
      { label: 'Engine', value: 'UE5' },
      { label: 'Perspective', value: 'TPS' },
      { label: 'Duration', value: '8 mo' },
      { label: 'Team', value: 'Solo' },
    ],
  },
  {
    slug: 'escape-room',
    title: '3D Escape Room',
    subtitle: 'Unity Group Project',
    tagline: 'A first-person puzzle adventure wrapped around a murder mystery.',
    category: 'Group',
    genre: 'Puzzle Adventure',
    engine: 'Unity',
    platforms: ['PC'],
    role: 'Level, puzzle & narrative design',
    period: 'Oct 2024 - Jan 2025',
    team: 'Student team',
    cover: '/covers/escape-room.webp',
    screenshots: [],
    youtubeId: '-2Y8lzWGPD8',
    accent: 'p2',
    overview: [
      'Developed Escape Room, a first-person puzzle adventure in Unity, as part of a team project. Designed levels, puzzle mechanics and narrative flow, creating logic-driven rooms that supported a murder mystery through environmental storytelling, cohesive progression and an immersive, collaborative gameplay experience.',
    ],
    coreLoop: [
      { title: 'Investigate the scene', body: 'Each room hides evidence that doubles as puzzle input.' },
      { title: 'Solve the lock', body: 'Logic-driven puzzles that reward deduction over pixel hunting.' },
      { title: 'Reveal the story', body: 'Every solved room advances the murder mystery.' },
    ],
    features: [
      { title: 'Environmental storytelling', body: 'Set dressing carries the narrative without cutscenes.' },
      { title: 'Cohesive progression', body: 'Puzzle difficulty and story revelation are paced together.' },
      { title: 'Team collaboration', body: 'Design docs and flow charts kept artists and programmers aligned.' },
    ],
    designNotes: [
      'Working in a team meant puzzle logic had to be documented precisely enough for others to implement without me in the room.',
    ],
    stats: [
      { label: 'Engine', value: 'Unity' },
      { label: 'Perspective', value: 'FPS' },
      { label: 'Duration', value: '4 mo' },
      { label: 'Team', value: 'Group' },
    ],
  },
]

// Image paths above are written from the site root; this adds the base path where the site is served from a sub-path.
export const projects: Project[] = projectEntries.map((project) => ({
  ...project,
  cover: asset(project.cover),
  screenshots: project.screenshots.map((shot) => ({ ...shot, src: asset(shot.src) })),
}))

export const featuredSlugs = ['motorcycle-company-tycoon', 'cosmo-master', 'life-story']

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug)
}

export const experience = [
  {
    role: 'Game Designer',
    company: 'HFG Entertainments',
    location: 'Chennai, Tamil Nadu',
    period: 'Nov 2025 - Present',
    body: 'Contributed to a new 2D side-scroller escape room game. Responsible for puzzle design, level flow and gameplay mechanics, collaborating with artists and developers to ensure logical progression, player engagement and smooth implementation.',
    tags: ['Game Design', 'Game Mechanics', 'Game Design Documentation'],
  },
  {
    role: 'Game Designer Intern',
    company: 'FlashSkool Edu',
    location: 'Online, Bangalore',
    period: 'Oct 2024 - Mar 2025',
    body: "Designed core gameplay mechanics for an 18th-century strategy game inspired by Age of Empires, recreating Shivaji Maharaj's era through historically authentic units, resources and battles. Built narrative-driven levels, prototyped systems and playtested extensively to balance education, strategy depth and player engagement.",
    tags: ['Game Design', 'Game Mechanics', 'Game Design Documentation'],
  },
  {
    role: 'Game Designer Intern',
    company: 'Dnnovate Technologies',
    location: 'Online, Bangalore',
    period: 'Apr 2023 - Jun 2023',
    body: 'Designed gameplay mechanics for an educational math game for children, creating engaging puzzles and interactive levels that integrated learning into fun, age-appropriate challenges. Prototyped and refined features through playtesting to improve usability, engagement and educational effectiveness.',
    tags: ['Game Design', 'Level Design', 'Game Testing'],
  },
]

export const education = {
  school: 'Jain University',
  degree: 'Bachelor of Science, Game Design and Development',
  period: 'Aug 2022 - Nov 2025',
  gpa: 'CGPA 9.2',
}

/** Single source for the About page cards and the resume (PDF, Word and /resume). */
export const certificates = [
  {
    title: 'Google Project Management Professional Certificate',
    issuer: 'Google (Coursera)',
    date: 'Oct 2025',
    url: 'https://www.coursera.org/account/accomplishments/professional-cert/08EKBOPGK9J2',
  },
  {
    title: 'IBM AI Product Manager Specialization',
    issuer: 'IBM (Coursera)',
    date: 'Oct 2025',
    url: 'https://www.coursera.org/account/accomplishments/specialization/BH15TWMTTDOQ',
  },
  {
    title: 'Game Design: Art and Concepts Specialization',
    issuer: 'CalArts (Coursera)',
    date: 'May 2025',
    url: 'https://www.coursera.org/account/accomplishments/specialization/NL6QU7KJ9BZP',
  },
]

export const languages = [
  { name: 'Tamil', level: 'Native' },
  { name: 'English', level: 'Professional' },
  { name: 'Kannada', level: 'Intermediate' },
]

export const skills = [
  {
    group: 'Design',
    items: ['Systems design', 'Core loop design', 'Puzzle design', 'Level design', 'Economy & progression', 'Narrative design', 'FTUE & onboarding', 'Live-ops & season passes'],
  },
  {
    group: 'Process',
    items: ['Game Design Documentation', 'Prototyping', 'Playtesting', 'Balancing & tuning', 'Flow charts & diagrams', 'Cross-discipline collaboration'],
  },
  {
  group: 'Production',
  items: [
    'Project planning & scheduling',
    'Roadmaps & milestones',
    'Agile / Scrum & sprint planning',
    'Backlog prioritisation',
    'Scope & risk management',
    'Stakeholder communication',
    'Team coordination',
    'QA & bug triage',
    'Release management',
    'Product strategy',
    'KPIs & player metrics',
  ],
  },
  {
    group: 'Tools & Engines',
    items: ['Unreal Engine 5', 'Unity', 'Blueprints', 'HTML5 / Web', 'Google Play publishing', 'itch.io publishing'],
  },
]

export const philosophy = [
  {
    title: 'Systems that explain themselves',
    body: 'A player should be able to trace a bad review score back to a suspension choice, or a failed heist back to an earlier decision. Readable cause and effect is the foundation of mastery.',
  },
  {
    title: 'Progression you can feel',
    body: 'Upgrades should change how the core action plays, not just the number next to it. In Cosmo Master every ship module alters slot economics; in Tycoon every tech unlocks a part you can hear.',
  },
  {
    title: 'Document for the people not in the room',
    body: 'Design docs, flow charts and GDDs are not paperwork. They are how a puzzle chain survives contact with artists, programmers and six months of iteration.',
  },
]

export const process = [
  { step: 'Concept', body: 'Define the fantasy, the verb set and the one promise the game makes. Write the pitch in a paragraph.' },
  { step: 'Systems map', body: 'Diagram resources, sinks, sources and feedback loops before any content exists.' },
  { step: 'Prototype', body: 'Build the smallest playable version of the loop. Ugly is fine. Boring is not.' },
  { step: 'Playtest', body: 'Watch people play without talking. Log where they stall, where they smile.' },
  { step: 'Tune & document', body: 'Balance numbers, rewrite the GDD, cut what does not earn its place.' },
  { step: 'Ship & live-ops', body: 'Launch, read the data, plan the season. Shipping is a design skill.' },
]
