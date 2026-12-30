import { hasFrontCapForProjectId } from '../config/folderFrontCap'
import { hasInnerPocketArtForProjectId } from '../config/folderInnerCardArt'
import {
  orderedPortfolioProjects,
  PORTFOLIO_PROJECTS,
  type ProjectCategory,
} from './portfolioProjects'

/** Expected showcase order (permanent ids) — keep in sync with product spec. */
const EXPECTED_SHOWCASE_IDS = [
  '1',
  '3',
  '7',
  '15',
  '4',
  '2',
  '17',
  '8',
  '9',
  '5',
  '10',
  '6',
  '16',
  '11',
  '18',
  '12',
  '19',
  '13',
  '14',
  '20',
] as const

const CATEGORY_TARGETS: Record<ProjectCategory, number> = {
  brand: 6,
  packaging: 8,
  ip: 6,
}

export function validatePortfolioProjects(): void {
  const errors: string[] = []

  if (PORTFOLIO_PROJECTS.length !== 20) {
    errors.push(`Expected 20 projects, found ${PORTFOLIO_PROJECTS.length}`)
  }

  const ids = PORTFOLIO_PROJECTS.map((p) => p.id)
  if (new Set(ids).size !== ids.length) {
    errors.push('Duplicate permanent project ids detected')
  }

  const orders = PORTFOLIO_PROJECTS.map((p) => p.displayOrder)
  const orderSet = new Set(orders)
  if (orderSet.size !== orders.length) {
    errors.push('Duplicate displayOrder values detected')
  }
  for (let n = 1; n <= PORTFOLIO_PROJECTS.length; n += 1) {
    if (!orderSet.has(n)) {
      errors.push(`Missing displayOrder ${n}`)
    }
  }

  const categoryCounts: Record<ProjectCategory, number> = {
    brand: 0,
    packaging: 0,
    ip: 0,
  }
  for (const project of PORTFOLIO_PROJECTS) {
    categoryCounts[project.category] += 1
    if (!hasFrontCapForProjectId(project.id)) {
      errors.push(`Missing front cap config for project id ${project.id}`)
    }
    if (!hasInnerPocketArtForProjectId(project.id)) {
      errors.push(`Missing inner pocket art for project id ${project.id}`)
    }
  }
  for (const [category, target] of Object.entries(CATEGORY_TARGETS) as [ProjectCategory, number][]) {
    if (categoryCounts[category] !== target) {
      errors.push(
        `Expected ${target} ${category} projects, found ${categoryCounts[category]}`,
      )
    }
  }

  const showcaseIds = orderedPortfolioProjects.map((p) => p.id)
  if (showcaseIds.join(',') !== EXPECTED_SHOWCASE_IDS.join(',')) {
    errors.push('Showcase order does not match specification')
  }

  if (errors.length > 0) {
    console.error('[portfolioProjects] validation failed:\n' + errors.map((e) => `  - ${e}`).join('\n'))
    throw new Error('Portfolio project registry failed validation')
  }
}