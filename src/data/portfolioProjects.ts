export type ProjectCategory = 'brand' | 'packaging' | 'ip'

export interface PortfolioProject {
  id: string
  name: string
  category: ProjectCategory
  displayOrder: number
}

/** Canonical project registry — adjust `displayOrder` only to change default list sort. */
export const PORTFOLIO_PROJECTS: readonly PortfolioProject[] = [
  { id: '1', name: '九州美学', category: 'brand', displayOrder: 1 },
  { id: '3', name: '厨道湘菜', category: 'brand', displayOrder: 2 },
  { id: '7', name: '引养黄精礼盒', category: 'packaging', displayOrder: 3 },
  { id: '15', name: '米酷与动友们', category: 'ip', displayOrder: 4 },
  { id: '4', name: '冯烫烫', category: 'brand', displayOrder: 5 },
  { id: '2', name: '一剂良方', category: 'brand', displayOrder: 6 },
  { id: '17', name: '小雷加速器', category: 'ip', displayOrder: 7 },
  { id: '8', name: '端午礼盒2026', category: 'packaging', displayOrder: 8 },
  { id: '9', name: '弘元宜生', category: 'packaging', displayOrder: 9 },
  { id: '5', name: '蛙耶', category: 'brand', displayOrder: 10 },
  { id: '10', name: '中秋礼盒2026', category: 'packaging', displayOrder: 11 },
  { id: '6', name: '668香辣虾', category: 'brand', displayOrder: 12 },
  { id: '16', name: 'kiki熊', category: 'ip', displayOrder: 13 },
  { id: '11', name: '端午礼盒2025', category: 'packaging', displayOrder: 14 },
  { id: '18', name: '磨牙兔', category: 'ip', displayOrder: 15 },
  { id: '12', name: '中秋礼盒2025', category: 'packaging', displayOrder: 16 },
  { id: '19', name: '香港甜心屋', category: 'ip', displayOrder: 17 },
  { id: '13', name: '引养黑芝麻丸', category: 'packaging', displayOrder: 18 },
  { id: '14', name: '来菜', category: 'packaging', displayOrder: 19 },
  { id: '20', name: '思味兔', category: 'ip', displayOrder: 20 },
] as const

/** Default gallery list sorted by showcase priority (`displayOrder`). */
export const orderedPortfolioProjects: readonly PortfolioProject[] = [...PORTFOLIO_PROJECTS].sort(
  (a, b) => a.displayOrder - b.displayOrder,
)

const projectByIdMap = new Map(PORTFOLIO_PROJECTS.map((p) => [p.id, p]))

export function projectById(id: string): PortfolioProject | undefined {
  return projectByIdMap.get(id)
}

/** Vol. number in the full portfolio (stable when filtering is added later). */
export function volumeNumberForProjectId(projectId: string): number {
  const project = projectById(projectId)
  if (!project) {
    throw new Error(`Unknown portfolio project id: ${projectId}`)
  }
  return project.displayOrder
}

export function projectCategoryForId(projectId: string): ProjectCategory {
  const project = projectById(projectId)
  if (!project) {
    throw new Error(`Unknown portfolio project id: ${projectId}`)
  }
  return project.category
}
