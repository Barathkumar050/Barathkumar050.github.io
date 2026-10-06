import type { GameState, OfficeKind, Offices } from '../types'

export interface OfficeTier {
  level: number
  name: string
  cost: number
  upkeep: number
  /** Company level required before this tier can be built. */
  companyLevel: number
  blurb: string
}

export const OFFICE_MAX_LEVEL = 5

export const OFFICE_TIERS: Record<OfficeKind, OfficeTier[]> = {
  rnd: [
    { level: 1, name: 'Garage Workbench', cost: 0, upkeep: 0, companyLevel: 1, blurb: 'Drawings pinned to the wall, one dyno that mostly works.' },
    { level: 2, name: 'Engineering Office', cost: 180000, upkeep: 4000, companyLevel: 1, blurb: 'Drafting tables, a proper dyno cell and a parts library.' },
    { level: 3, name: 'Development Centre', cost: 650000, upkeep: 12000, companyLevel: 3, blurb: 'Test track access, CAD stations and a prototype shop.' },
    { level: 4, name: 'Technical Campus', cost: 2400000, upkeep: 35000, companyLevel: 4, blurb: 'Wind tunnel, emissions lab and a materials department.' },
    { level: 5, name: 'Innovation Institute', cost: 8000000, upkeep: 90000, companyLevel: 6, blurb: 'Simulation cluster, battery lab and in-house electronics.' },
  ],
  manufacturing: [
    { level: 1, name: 'Shop Floor Desk', cost: 0, upkeep: 0, companyLevel: 1, blurb: 'The foreman keeps the schedule in a notebook.' },
    { level: 2, name: 'Production Office', cost: 150000, upkeep: 3500, companyLevel: 1, blurb: 'Planners, a parts buyer and real shift scheduling.' },
    { level: 3, name: 'Operations Centre', cost: 550000, upkeep: 10000, companyLevel: 3, blurb: 'Supplier contracts, inbound logistics and QA lab.' },
    { level: 4, name: 'Industrial Engineering', cost: 2000000, upkeep: 30000, companyLevel: 4, blurb: 'Line balancing, MES software and kaizen teams.' },
    { level: 5, name: 'Global Operations HQ', cost: 7000000, upkeep: 80000, companyLevel: 6, blurb: 'Digital twins of every line, worldwide supply chain.' },
  ],
}

export const OFFICE_META: Record<OfficeKind, { title: string; subtitle: string; effects: string[] }> = {
  rnd: {
    title: 'R&D Office',
    subtitle: 'Where engines and motorcycles are born.',
    effects: ['+15% research speed per level', '+12% faster engine and bike development per level', '+2 research points per month per level'],
  },
  manufacturing: {
    title: 'Manufacturing Office',
    subtitle: 'Planning, purchasing and quality for the factory.',
    effects: ['+8% line capacity per level', '-10% defect rate per level', '-2% unit cost per level'],
  },
}

export function officesOf(s: Pick<GameState, 'offices'>): Offices {
  return s.offices ?? { rnd: 1, manufacturing: 1 }
}

export function officeTier(kind: OfficeKind, level: number): OfficeTier {
  const tiers = OFFICE_TIERS[kind]
  return tiers[Math.min(tiers.length, Math.max(1, level)) - 1]
}

export function officeUpkeep(s: Pick<GameState, 'offices'>) {
  const o = officesOf(s)
  return officeTier('rnd', o.rnd).upkeep + officeTier('manufacturing', o.manufacturing).upkeep
}

export const rndResearchMult = (s: Pick<GameState, 'offices'>) => 1 + (officesOf(s).rnd - 1) * 0.15
export const manufacturingCapacityMult = (s: Pick<GameState, 'offices'>) => 1 + (officesOf(s).manufacturing - 1) * 0.08
export const manufacturingDefectMult = (s: Pick<GameState, 'offices'>) => 1 - (officesOf(s).manufacturing - 1) * 0.1
export const manufacturingCostMult = (s: Pick<GameState, 'offices'>) => 1 - (officesOf(s).manufacturing - 1) * 0.02
