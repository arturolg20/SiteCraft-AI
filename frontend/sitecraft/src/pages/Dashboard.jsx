import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import TopNav from '../components/layout/TopNav'
import Sidebar from '../components/layout/Sidebar'
import BottomNav from '../components/layout/BottomNav'
import Footer from '../components/layout/Footer'
import StatusBadge from '../components/ui/StatusBadge'
import { useApp } from '../context/AppContext'
import { storageService } from '../services/storage'
import { apiService } from '../services/api'

const STAT_CARDS = [
  { label: 'Total Projects', icon: 'layers', color: 'bg-secondary-fixed text-on-secondary-fixed-variant', valueKey: 'total' },
  { label: 'Generated', icon: 'check_circle', color: 'bg-[#E3F2FD] text-[#1565C0]', valueKey: 'generated' },
  { label: 'Published', icon: 'rocket_launch', color: 'bg-[#E8F5E9] text-[#2E7D32]', valueKey: 'published' },
  { label: 'Drafts', icon: 'edit_note', color: 'bg-surface-container-high text-on-surface-variant', valueKey: 'drafts' },
]

export default function Dashboard() {
  const navigate = useNavigate()
  const { setActiveProject, resetWizard } = useApp()
  const [projects, setProjects] = useState([])
  const [publishing, setPublishing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [filter, setFilter] = useState('all')

  const load = () => setProjects(storageService.getProjects())

  useEffect(() => { load() }, [])

  const stats = {
    total: projects.length,
    generated: projects.filter((p) => p.status === 'generated').length,
    published: projects.filter((p) => p.status === 'published').length,
    drafts: projects.filter((p) => p.status === 'draft').length,
  }

  const filtered = projects.filter((p) => filter === 'all' || p.status === filter)

  const handleEdit = (project) => {
    setActiveProject(project)
    navigate('/preview')
  }

  const handleRegenerate = (project) => {
    const updated = storageService.updateProjectStatus(project.id, 'generating')
    setActiveProject(updated)
    navigate('/generating')
  }

  const handlePublish = async (project) => {
    setPublishing(project.id)
    try {
      const result = await apiService.publishSite(project)
      if (result.success) {
        storageService.updateProjectStatus(project.id, 'published', { publishedUrl: result.published_url })
        load()
      }
    } catch (e) {
      console.error('Publish failed:', e)
    } finally {
      setPublishing(null)
    }
  }

  const handleDelete = (id) => {
    setDeleting(id)
    setTimeout(() => {
      storageService.deleteProject(id)
      load()
      setDeleting(null)
    }, 400)
  }

  const handleNewProject = () => {
    resetWizard()
    navigate('/templates')
  }

  return (
    <div className="bg-surface text-on-surface font-body-base min-h-screen">
      <TopNav />
      <Sidebar />

      <main className="lg:pl-[280px] pt-8 pb-32 px-4 md:px-10">
        <div className="max-w-6xl mx-auto">

          {/* Header */}
          <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-secondary font-mono-ui text-mono-ui uppercase tracking-wider mb-2 block">My Workspace</span>
              <h1 className="text-[32px] md:text-[48px] font-bold leading-tight tracking-tight text-primary mb-2">Dashboard</h1>
              <p className="text-on-surface-variant text-body-base">Manage and monitor all your AI-generated websites.</p>
            </div>
            <button
              onClick={handleNewProject}
              className="flex items-center gap-2 px-6 py-3 bg-secondary text-on-secondary rounded-xl font-semibold shadow-md hover:brightness-110 active:scale-95 transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined">add</span>
              New Project
            </button>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {STAT_CARDS.map((s) => (
              <div key={s.label} className="bg-white border border-outline-variant/30 rounded-2xl p-6 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.color}`}>
                  <span className="material-symbols-outlined">{s.icon}</span>
                </div>
                <div>
                  <div className="text-2xl font-bold text-primary">{stats[s.valueKey]}</div>
                  <div className="text-xs text-on-surface-variant font-semibold uppercase tracking-wider">{s.label}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Filter tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-1">
            {['all', 'draft', 'generating', 'generated', 'published'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-body-sm font-semibold whitespace-nowrap capitalize transition-all ${
                  filter === f
                    ? 'bg-secondary text-white shadow-sm'
                    : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                }`}
              >
                {f === 'all' ? 'All Projects' : f}
              </button>
            ))}
          </div>

          {/* Projects list */}
          {filtered.length === 0 ? (
            <EmptyState onNew={handleNewProject} filter={filter} />
          ) : (
            <div className="grid gap-4">
              {filtered.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onEdit={() => handleEdit(project)}
                  onRegenerate={() => handleRegenerate(project)}
                  onPublish={() => handlePublish(project)}
                  onDelete={() => handleDelete(project.id)}
                  publishing={publishing === project.id}
                  deleting={deleting === project.id}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer withSidebarOffset />
      <BottomNav />
    </div>
  )
}

function ProjectCard({ project, onEdit, onRegenerate, onPublish, onDelete, publishing, deleting }) {
  const [expanded, setExpanded] = useState(false)

  const createdAt = new Date(project.createdAt).toLocaleDateString('en-US', {
    month: 'short', day: 'numeric', year: 'numeric',
  })

  const canPreview = ['generated', 'published'].includes(project.status)
  const canPublish = project.status === 'generated'
  const canRegenerate = ['generated', 'published', 'draft'].includes(project.status)

  return (
    <div
      className={`bg-white border border-outline-variant/30 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden ${
        deleting ? 'opacity-30 scale-98 pointer-events-none' : ''
      }`}
    >
      <div className="p-6 flex flex-col md:flex-row md:items-center gap-4">
        {/* Icon */}
        <div className="w-14 h-14 rounded-2xl bg-secondary-fixed flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-secondary text-2xl">language</span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-3 mb-1">
            <h3 className="font-semibold text-primary truncate">
              {project.formData?.businessName || 'Untitled Project'}
            </h3>
            <StatusBadge status={project.status} />
            {project.templateCategory && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant bg-surface-container-high px-2 py-0.5 rounded-full">
                {project.templateCategory}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-body-sm text-on-surface-variant">
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">auto_awesome_motion</span>
              {project.templateName || 'Custom'}
            </span>
            <span className="flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {createdAt}
            </span>
            {project.publishedUrl && (
              <a
                href={project.publishedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-secondary hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                <span className="material-symbols-outlined text-[14px]">open_in_new</span>
                {project.publishedUrl.replace('https://', '')}
              </a>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {canPreview && (
            <button
              onClick={onEdit}
              className="flex items-center gap-1.5 px-4 py-2 border border-secondary text-secondary rounded-lg text-body-sm font-semibold hover:bg-secondary-fixed transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">visibility</span>
              Preview
            </button>
          )}
          {canRegenerate && (
            <button
              onClick={onRegenerate}
              className="flex items-center gap-1.5 px-4 py-2 border border-outline-variant text-on-surface-variant rounded-lg text-body-sm font-semibold hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">refresh</span>
              Regenerate
            </button>
          )}
          {canPublish && (
            <button
              onClick={onPublish}
              disabled={publishing}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-on-primary rounded-lg text-body-sm font-semibold hover:opacity-90 transition-all disabled:opacity-50"
            >
              {publishing ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
              )}
              {publishing ? 'Publishing...' : 'Publish'}
            </button>
          )}
          <button
            onClick={() => setExpanded((v) => !v)}
            className="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">{expanded ? 'expand_less' : 'more_horiz'}</span>
          </button>
        </div>
      </div>

      {/* Expanded: JSON payload preview + delete */}
      {expanded && (
        <div className="border-t border-outline-variant/30 bg-surface-container-low px-6 py-4 space-y-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider">Project Details</span>
            <button
              onClick={onDelete}
              className="flex items-center gap-1 text-error text-body-sm font-semibold hover:underline"
            >
              <span className="material-symbols-outlined text-[14px]">delete</span>
              Delete
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-body-sm">
            <Detail label="Industry" value={project.formData?.industry || '—'} />
            <Detail label="Location" value={project.formData?.location || '—'} />
            <Detail label="Language" value={project.formData?.language || '—'} />
            <Detail label="Project ID" value={project.id.slice(0, 14) + '...'} />
          </div>
          {project.formData?.description && (
            <p className="text-body-sm text-on-surface-variant bg-white border border-outline-variant/30 rounded-lg px-4 py-3">
              {project.formData.description}
            </p>
          )}
          {project.status === 'draft' && (
            <button
              onClick={onEdit}
              className="flex items-center gap-2 text-secondary text-body-sm font-semibold hover:underline"
            >
              <span className="material-symbols-outlined text-[14px]">edit</span>
              Continue editing in Wizard
            </button>
          )}
        </div>
      )}
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant mb-1">{label}</div>
      <div className="font-medium text-primary truncate">{value}</div>
    </div>
  )
}

function EmptyState({ onNew, filter }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <div className="w-24 h-24 rounded-full bg-surface-container-high flex items-center justify-center mb-6">
        <span className="material-symbols-outlined text-[48px] text-on-surface-variant">
          {filter === 'all' ? 'layers' : 'filter_list'}
        </span>
      </div>
      <h3 className="text-headline-md font-headline-md text-primary mb-3">
        {filter === 'all' ? 'No projects yet' : `No ${filter} projects`}
      </h3>
      <p className="text-on-surface-variant text-body-base max-w-sm mb-8">
        {filter === 'all'
          ? 'Start by selecting a template and let our AI build your dream website in seconds.'
          : `You don't have any ${filter} projects. Try a different filter.`}
      </p>
      {filter === 'all' && (
        <button
          onClick={onNew}
          className="px-8 py-3 bg-secondary text-on-secondary rounded-xl font-semibold shadow-md hover:brightness-110 transition-all flex items-center gap-2"
        >
          <span className="material-symbols-outlined">add</span>
          Create first project
        </button>
      )}
    </div>
  )
}
