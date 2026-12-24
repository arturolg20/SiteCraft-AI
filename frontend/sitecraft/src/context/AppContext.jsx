import { createContext, useContext, useState } from 'react'

const AppContext = createContext(null)
const ACTIVE_PROJECT_KEY = 'sitecraft_active_project'

export function AppProvider({ children }) {
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [wizardData, setWizardData] = useState({})

  const [activeProjectState, setActiveProjectState] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(ACTIVE_PROJECT_KEY) || 'null')
    } catch {
      return null
    }
  })

  const setActiveProject = (project) => {
    setActiveProjectState(project)
    if (project) {
      localStorage.setItem(ACTIVE_PROJECT_KEY, JSON.stringify(project))
    } else {
      localStorage.removeItem(ACTIVE_PROJECT_KEY)
    }
  }

  const resetWizard = () => {
    setSelectedTemplate(null)
    setWizardData({})
    setActiveProject(null)
  }

  return (
    <AppContext.Provider
      value={{
        selectedTemplate,
        setSelectedTemplate,
        wizardData,
        setWizardData,
        activeProject: activeProjectState,
        setActiveProject,
        resetWizard,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}