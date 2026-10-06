import type { BikeDesign, Competitor, Review } from '../types'
import { CATEGORY_MAP } from '../data/world'
import { competitorBaseScore } from '../data/competitors'
import { economyScore, fairPrice, performanceScore } from './bike'
import { clamp } from './engine'

export function categoryBenchmark(category: string, competitors: Competitor[], year: number) {
  const scores = competitors.flatMap((c) => c.lineup.filter((b) => b.category === category && c.alive).map((b) => b.score))
  if (scores.length === 0) return competitorBaseScore(year)
  return scores.reduce((a, b) => a + b, 0) / scores.length
}

const QUOTES: Record<string, { high: string; low: string }> = {
  performance: { high: 'Acceleration that rearranges your internal organs.', low: 'Performance is, charitably, relaxed.' },
  handling: { high: 'It changes direction like a thought.', low: 'Corners are approached with a certain reluctance.' },
  comfort: { high: 'You could cross a continent and arrive fresh.', low: 'After an hour we were looking for excuses to stop.' },
  reliability: { high: 'Built like a bank vault. It will outlive its owner.', low: 'Our test bike spent more time on the stand than the road.' },
  technology: { high: 'The electronics package is a generation ahead.', low: 'Technologically, this is yesterday\'s motorcycle.' },
  value: { high: 'At this price it is practically theft.', low: 'The price tag is the hardest thing to swallow.' },
  styling: { high: 'Heads turn. Every single time.', low: 'Styling appears to have been an afterthought.' },
}

export function generateReview(bike: BikeDesign, isEv: boolean, competitors: Competitor[], year: number): Review {
  const cat = CATEGORY_MAP[bike.category]
  const bench = categoryBenchmark(bike.category, competitors, year)
  const w = cat.weights
  const meanW = Object.values(w).reduce((a, v) => a + v, 0) / Object.values(w).length
  const expect = (k: keyof typeof w) => clamp(bench * Math.pow(w[k] / meanW, 0.45), 8, 95)

  const perf = performanceScore(bike.stats.topSpeed, bike.stats.accel)
  const rate = (stat: number, k: keyof typeof w) => clamp(5.5 + (stat - expect(k)) / 9, 1, 10)

  const performance = rate(perf, 'performance')
  const handling = rate(bike.stats.handling, 'handling')
  const comfort = rate(bike.stats.comfort, 'comfort')
  const reliability = rate(bike.stats.reliability, 'reliability')
  const technology = rate(bike.stats.tech, 'tech')
  const styling = rate(bike.stats.style, 'style')
  const econ = rate(economyScore(bike.stats, isEv), 'economy')
  const fair = fairPrice(bike.category, bike.stats.overall, year)
  const value = clamp(5.5 + (fair / Math.max(bike.price, 1) - 1) * 9, 1, 10)

  const scores: Record<string, number> = { performance, handling, comfort, reliability, technology, value, styling }
  const weights: Record<string, number> = {
    performance: w.performance,
    handling: w.handling,
    comfort: w.comfort,
    reliability: w.reliability,
    technology: w.tech,
    value: 1.3,
    styling: w.style,
  }
  const wsum = Object.values(weights).reduce((a, v) => a + v, 0)
  const overallRaw = Object.keys(scores).reduce((a, k) => a + scores[k] * weights[k], 0) / wsum
  const overall = clamp(overallRaw * 0.85 + econ * 0.15, 1, 10)

  const entries = Object.entries(scores)
  const best = entries.reduce((a, b) => (b[1] > a[1] ? b : a))
  const worst = entries.reduce((a, b) => (b[1] < a[1] ? b : a))
  const quote = best[1] >= 7 && worst[1] >= 5 ? QUOTES[best[0]].high : worst[1] <= 4 ? QUOTES[worst[0]].low : `${QUOTES[best[0]].high} ${QUOTES[worst[0]].low}`

  const r = (v: number) => Math.round(v * 10) / 10
  return {
    overall: r(overall),
    performance: r(performance),
    handling: r(handling),
    comfort: r(comfort),
    reliability: r(reliability),
    technology: r(technology),
    value: r(value),
    styling: r(styling),
    quote,
  }
}
