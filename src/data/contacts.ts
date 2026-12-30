import { orderedPortfolioProjects } from './portfolioProjects'

export interface Contact {
  id: string
  name: string
}

/** Folder stack list — order comes solely from each project's `displayOrder`. */
export const contacts: Contact[] = orderedPortfolioProjects.map((project) => ({
  id: project.id,
  name: project.name,
}))