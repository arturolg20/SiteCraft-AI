const STORAGE_KEY = 'sitecraft_projects'

export const storageService = {
  getProjects() {
    try {
      const data = localStorage.getItem(STORAGE_KEY)
      return data ? JSON.parse(data) : []
    } catch (e) {
      console.error('Failed to read projects from storage:', e)
      return []
    }
  },

  saveProject(project) {
    try {
      const projects = this.getProjects()
      const idx = projects.findIndex((p) => p.id === project.id)
      if (idx >= 0) {
        projects[idx] = project
      } else {
        projects.unshift(project)
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
      return project
    } catch (e) {
      console.error('Failed to save project:', e)
      return null
    }
  },

  deleteProject(id) {
    try {
      const projects = this.getProjects().filter((p) => p.id !== id)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
      return true
    } catch (e) {
      console.error('Failed to delete project:', e)
      return false
    }
  },

  getProject(id) {
    return this.getProjects().find((p) => p.id === id) || null
  },

  updateProjectStatus(id, status, extra = {}) {
    const project = this.getProject(id)
    if (!project) return null
    return this.saveProject({ ...project, status, ...extra, updatedAt: new Date().toISOString() })
  },

  createProject(formData, template) {
    const projectSlug =
      (formData.businessName || "website")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")

    const project = {
      id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      status: 'draft',
      project_slug: projectSlug,

      template_id: template.template_id,
      templateName: template.name,
      templateCategory: template.category,
      formData,

      previewUrl: null,
      publishedUrl: null,
      
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    return this.saveProject(project)
  },
}
