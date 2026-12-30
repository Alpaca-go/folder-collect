import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { validatePortfolioProjects } from './data/portfolioProjects.validate'
import App from './App'

validatePortfolioProjects()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
