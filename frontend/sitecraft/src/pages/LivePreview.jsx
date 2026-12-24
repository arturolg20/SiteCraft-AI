import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { storageService } from '../services/storage'
import { apiService } from '../services/api'
import RegenerateModal from '../components/RegenerateModal'

const VIEWPORTS = [
  {
    id: "desktop",
    icon: "desktop_windows",
    width: "1280px",
  },
  {
    id: "tablet",
    icon: "tablet_mac",
    width: "820px",
  },
  {
    id: "mobile",
    icon: "smartphone",
    width: "390px",
  },
]

export default function LivePreview() {
  const navigate = useNavigate()
  const { activeProject, setActiveProject } = useApp()

  const [viewport, setViewport] = useState('desktop')
  const [syncing, setSyncing] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [regenerating, setRegenerating] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const [publishSuccess, setPublishSuccess] = useState(null)
  const [regenerateModalOpen, setRegenerateModalOpen] = useState(false)

const project = activeProject || storageService.getActiveProject?.()

  const previewUrl =
  project?.localScreenshotUrl ||
  project?.generationResult?.local_screenshot_url ||
  project?.previewUrl ||
  project?.preview_url ||
  project?.imageUrl ||
  project?.generationResult?.image_url ||
  project?.generationResult?.preview_url

  const htmlPreviewUrl =
    project?.localHtmlUrl ||
    project?.generationResult?.local_html_url ||
    project?.htmlUrl ||
    project?.generationResult?.html_url

  const previewImages =
    project?.previewImages ||
    project?.preview_images ||
    project?.generationResult?.preview_images ||
    []

  const generationMode =
    project?.generationResult?.generation_mode ||
    project?.generation_mode ||
    project?.generationMode ||
    project?.formData?.projectType ||
    'template'

  const isStitchPending =
  (generationMode === 'scratch' || generationMode === 'customize') &&
  previewImages.length === 0 &&
  !previewUrl &&
  !htmlPreviewUrl

  const projectName = project?.formData?.businessName || 'My Website'
  const viewWidth = VIEWPORTS.find((v) => v.id === viewport)?.width || '100%'

  const handlePublish = async () => {
    if (!project) return

    setPublishing(true)

    try {
      const result = await apiService.publishSite(project)
      console.log("RESULT FROM API", result)

      if (result.success) {
        const updated = storageService.updateProjectStatus(project.id, 'published', {
          publishedUrl: result.published_url,
        })

        setActiveProject(updated)
        setPublishSuccess(result.published_url)
      }
    } catch (e) {
      console.error('Publish failed:', e)
    } finally {
      setPublishing(false)
    }
  }

  const handleOpenRegenerate = () => {
    if (!project) return

    setRegenerateModalOpen(true)
  }

  const handleRegenerateSubmit = async (regenerationData) => {
    if (!project || regenerating) return

    console.log('REGENERATE PROJECT', project)
    console.log('REGENERATION DATA', regenerationData)

    setRegenerating(true)

    try {
      const result = await apiService.regenerateSite(
        project,
        regenerationData
      )

      if (!result.success) {
        throw new Error(
          result.message || 'Regeneration failed'
        )
      }

      const requestedState =
        regenerationData.requested_state || {}

      const updatedFormData = {
        ...project.formData,

        primaryColor:
          requestedState.primary_color ??
          project.formData?.primaryColor,

        typography:
          requestedState.typography ??
          project.formData?.typography,

        brandTone:
          requestedState.brand_tone ??
          project.formData?.brandTone,

        pages:
          requestedState.pages ??
          project.formData?.pages,

        ctaText:
          requestedState.cta_text ??
          project.formData?.ctaText,

        contactEmail:
          requestedState.contact_email ??
          project.formData?.contactEmail,

        language:
          requestedState.language ??
          project.formData?.language,

        seoKeywords:
          requestedState.seo_keywords ??
          project.formData?.seoKeywords,

        aiInstructions:
          requestedState.ai_instructions ??
          project.formData?.aiInstructions,
      }

      const updated = storageService.updateProjectStatus(
        project.id,
        'generated',
        {
          formData: updatedFormData,

          project_slug:
            result.project_slug ||
            project.project_slug,

          previewUrl:
            result.local_screenshot_url ||
            result.image_url ||
            result.preview_url,

          preview_url:
            result.local_screenshot_url ||
            result.image_url ||
            result.preview_url,

          localScreenshotUrl:
            result.local_screenshot_url,

          localHtmlUrl:
            result.local_html_url,

          imageUrl:
            result.image_url ||
            result.preview_url,

          htmlUrl:
            result.local_html_url ||
            result.html_url,

          previewImages:
            result.preview_images || [],

          preview_images:
            result.preview_images || [],

          generation_mode:
            result.generation_mode,

          generationMode:
            result.generation_mode,

          generationResult: result,

          generatedPrompt:
            result.prompt,

          templateId:
            result.template_id,

          templatePrompt:
            result.template_prompt,

          lastRegeneration: {
            ...regenerationData,
            generated_at:
              result.generated_at ||
              new Date().toISOString(),
          },
        }
      )

      setActiveProject(updated)
      setRegenerateModalOpen(false)
    } catch (error) {
      console.error(
        'Regeneration failed:',
        error
      )

      alert(error.message)
    } finally {
      setRegenerating(false)
    }
  }

    const handleDownloadProject = async () => {
      if (!project || downloading) return

      setDownloading(true)

      try {
        const result = await apiService.downloadProject(project)

        if (!result.success) {
          throw new Error(
            result.message || 'Project download failed'
          )
        }

        if (!result.download_url) {
          throw new Error(
            'The server did not return a download URL'
          )
        }

        const link = document.createElement('a')

        link.href = result.download_url
        link.download = result.zip_filename || ''
        link.style.display = 'none'

        document.body.appendChild(link)
        link.click()
        link.remove()
      } catch (error) {
        console.error('Download failed:', error)
        alert(error.message)
      } finally {
        setDownloading(false)
      }
    }
  return (
    <div className="bg-surface font-body-base text-on-surface overflow-hidden h-screen flex flex-col">
      <header className="bg-surface/80 backdrop-blur-xl sticky top-0 w-full shadow-sm z-50 border-b border-outline-variant/30">
        <div className="flex justify-between items-center px-4 md:px-10 py-4 max-w-[1440px] mx-auto">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
            <span
              className="material-symbols-outlined text-secondary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              bolt
            </span>
            <h1 className="font-display-lg text-headline-md tracking-tighter text-primary">
              AIGenius
            </h1>
          </div>

          <nav className="hidden md:flex gap-8">
            <span className="text-secondary font-semibold border-b-2 border-secondary pb-1 font-body-sm text-body-sm cursor-pointer">
              Live Editor
            </span>
            <span
              onClick={() => navigate('/templates')}
              className="text-on-surface-variant font-medium hover:text-secondary transition-colors duration-200 font-body-sm text-body-sm cursor-pointer"
            >
              Templates
            </span>
            <span
              onClick={() => navigate('/dashboard')}
              className="text-on-surface-variant font-medium hover:text-secondary transition-colors duration-200 font-body-sm text-body-sm cursor-pointer"
            >
              Dashboard
            </span>
          </nav>

          <div className="flex items-center gap-4">

            <button
              onClick={handleDownloadProject}
              disabled={downloading || !project}
              className="bg-surface-container-high text-on-surface px-6 py-2 rounded-lg font-body-sm text-body-sm font-semibold hover:bg-surface-container transition-all shadow-md disabled:opacity-60 flex items-center gap-2"
            >
              {downloading && (
                <div className="w-4 h-4 border-2 border-current/30 border-t-current rounded-full animate-spin" />
              )}

              {downloading
                ? 'Preparing ZIP...'
                : 'Download Project'}
            </button>

            {publishSuccess ? (
              <div className="flex items-center gap-2 text-body-sm text-[#2E7D32] bg-[#E8F5E9] px-4 py-2 rounded-lg">
                <span className="material-symbols-outlined text-sm">
                  check_circle
                </span>
                Published!
              </div>
            ) : (
              <button
                onClick={handlePublish}
                disabled={publishing}
                className="bg-secondary text-on-secondary px-6 py-2 rounded-lg font-body-sm text-body-sm font-semibold hover:opacity-90 active:scale-95 transition-all shadow-md disabled:opacity-60 flex items-center gap-2"
              >
                {publishing && (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}

                {publishing ? 'Publishing...' : 'Publish Website'}
              </button>
            )}

            <div className="w-10 h-10 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container cursor-pointer border-2 border-outline-variant/20">
              <span className="material-symbols-outlined">
                account_circle
              </span>
            </div>
          </div>
        </div>
      </header>
      
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        <aside
          className="hidden lg:flex flex-col py-8 bg-surface border-r border-outline-variant/20 fixed left-0 h-full w-[80px] z-40 items-center gap-8"
          style={{ top: '65px' }}
        >
          {[
            { icon: 'dashboard', label: 'Build', active: true },
            { icon: 'auto_awesome_motion', label: 'Layout' },
            { icon: 'palette', label: 'Style' },
            { icon: 'folder_open', label: 'Assets' },
          ].map((item) => (
            <div
              key={item.label}
              className={`group cursor-pointer flex flex-col items-center gap-1 transition-all duration-200 ${
                item.active
                  ? 'text-secondary'
                  : 'text-on-surface-variant hover:text-secondary'
              }`}
            >
              <div
                className={`p-3 rounded-xl ${
                  item.active ? 'bg-secondary-fixed' : 'group-hover:bg-surface-container-high'
                }`}
              >
                <span
                  className="material-symbols-outlined"
                  style={item.active ? { fontVariationSettings: "'FILL' 1" } : {}}
                >
                  {item.icon}
                </span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-widest">
                {item.label}
              </span>
            </div>
          ))}
        </aside>

        <div className="flex-1 lg:ml-[80px] flex flex-col lg:flex-row h-full">
          <section className="lg:w-[450px] bg-white border-r border-outline-variant/30 flex flex-col h-1/2 lg:h-full z-10">
            <div className="p-6 border-b border-outline-variant/20 flex justify-between items-center bg-surface-container-low">
              <div>
                <h2 className="font-headline-md text-headline-md text-primary">
                  Customizer
                </h2>
                <p className="font-body-sm text-body-sm text-on-surface-variant">
                  AI-powered generation
                </p>
              </div>
              <span className="material-symbols-outlined text-secondary animate-pulse">
                auto_awesome
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {project && (
                <div className="p-4 bg-surface-container-low rounded-xl">
                  <div className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider mb-2">
                    Project
                  </div>
                  <div className="font-semibold text-primary">{projectName}</div>
                  <div className="text-body-sm text-on-surface-variant mt-1">
                    {project.templateName}
                  </div>
                </div>
              )}

              {previewUrl && (
                <div className="p-4 bg-surface-container-low rounded-xl">
                  <div className="text-label-caps font-label-caps text-on-surface-variant uppercase tracking-wider mb-2">
                    Preview URL
                  </div>
                  <a
                    href={previewUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-body-sm text-secondary break-all hover:underline"
                  >
                    {previewUrl}
                  </a>
                </div>
              )}

              <div className="space-y-4">
                <label className="font-mono-ui text-mono-ui uppercase tracking-wider text-on-primary-container block">
                  Brand Voice
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: 'Modern', icon: 'rocket_launch' },
                    { label: 'Classic', icon: 'history_edu' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      className="flex items-center gap-2 px-4 py-3 rounded-xl border border-outline-variant text-on-surface-variant font-body-sm text-body-sm hover:bg-surface-container transition-all first:border-secondary first:bg-secondary-fixed first:text-on-secondary-fixed-variant"
                    >
                      <span className="material-symbols-outlined text-sm">{opt.icon}</span>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-primary-container rounded-2xl p-6 text-on-primary-container">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-on-tertiary-container">
                    auto_fix_high
                  </span>
                  <span className="font-label-caps text-label-caps uppercase text-on-tertiary-container">
                    Magic Tool
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-on-secondary-container mb-4">
                  Describe any component you want to add, and AI will generate the code and content.
                </p>
                <div className="relative">
                  <input
                    className="w-full bg-white/10 border border-white/20 rounded-lg py-2 pl-4 pr-10 text-white font-body-sm text-body-sm placeholder:text-white/40 focus:ring-0 focus:border-white/40 outline-none"
                    placeholder="e.g. '3-column pricing table'"
                  />
                  <span className="material-symbols-outlined absolute right-3 top-2 text-white/60">
                    send
                  </span>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-outline-variant/20 bg-surface-container-lowest space-y-3">
              <button
                onClick={handleOpenRegenerate}
                disabled={regenerating || !project}
                className="w-full bg-primary text-on-primary py-4 rounded-xl font-body-base text-body-base font-bold shadow-lg hover:bg-on-surface-variant transition-all active:scale-[0.98] disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {regenerating && (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                )}

                {regenerating
                  ? 'Generating variation...'
                  : 'Regenerate Variation'}
              </button>

              <button
                onClick={() => navigate('/dashboard')}
                className="w-full bg-surface-container-high text-on-surface-variant py-3 rounded-xl font-body-sm text-body-sm font-semibold hover:bg-surface-variant transition-all"
              >
                Back to Dashboard
              </button>
            </div>
          </section>

          <section className="flex-1 bg-surface-dim p-4 lg:p-12 relative h-1/2 lg:h-full overflow-hidden flex flex-col">
            <div className="flex justify-center mb-6 gap-2">
              <div className="bg-white/90 backdrop-blur rounded-full px-2 py-1 flex items-center gap-1 shadow-sm border border-outline-variant/20">
                {VIEWPORTS.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setViewport(v.id)}
                    className={`p-2 rounded-full transition-colors ${
                      viewport === v.id
                        ? 'bg-secondary-fixed text-secondary'
                        : 'text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{v.icon}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex items-start justify-center overflow-auto">
              <div
                className="bg-white rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] border border-white/50 overflow-hidden relative flex flex-col transition-all duration-300"
                style={{
                  minHeight: '700px',
                }}
              >
                {syncing && (
                  <div className="absolute top-4 right-4 bg-secondary text-on-secondary px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-2 shadow-lg z-10">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
                    SYNCING PREVIEW
                  </div>
                )}

                {htmlPreviewUrl ? (
                  <div className="w-full min-h-[700px] bg-[#ececec] overflow-auto flex justify-center items-start p-4 lg:p-8">
                    <div
                      className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden transition-all duration-300 flex-shrink-0"
                      style={{
                        width: viewWidth,
                        maxWidth: '100%',
                        height: 'calc(100vh - 190px)',
                        minHeight: '700px',
                      }}
                    >
                      <iframe
                        src={htmlPreviewUrl}
                        title="Interactive website preview"
                        className="w-full h-full border-0 bg-white"
                      />
                    </div>
                  </div>
                ) : previewUrl ? (
                  <div className="w-full min-h-[700px] bg-[#ececec] overflow-auto flex justify-center items-start p-4 lg:p-8">
                    <img
                      src={previewUrl}
                      alt="Website Preview"
                      className="block h-auto max-w-full rounded-xl shadow-2xl border border-gray-200"
                    />
                  </div>
                ) : previewImages.length > 0 ? (
                  <div className="w-full bg-white overflow-y-auto">
                    {previewImages.map((item) => (
                      <section key={item.image}>
                        <div className="px-6 py-3 bg-surface-container-low">
                          <h3 className="font-semibold text-primary capitalize">
                            {item.name.replaceAll('_', ' ')}
                          </h3>
                        </div>

                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-auto block"
                        />
                      </section>
                    ))}
                  </div>
                ) : isStitchPending ? (
                  <div className="flex items-center justify-center h-full min-h-[700px] bg-white">
                    <div className="max-w-xl text-center p-8">
                      <span className="material-symbols-outlined text-6xl text-secondary mb-4">
                        auto_awesome
                      </span>

                      <h3 className="text-2xl font-bold mb-3">
                        Stitch preview pending
                      </h3>

                      <p className="text-on-surface-variant mb-4">
                        The AI prompt has been generated, but the real Stitch visual preview is not connected yet.
                      </p>

                      <p className="text-body-sm text-on-surface-variant">
                        Mode: {generationMode}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full min-h-[700px]">
                    <div className="text-center p-8">
                      <span className="material-symbols-outlined text-6xl text-outline mb-4">
                        visibility
                      </span>

                      <h3 className="text-xl font-bold mb-2">
                        No preview available
                      </h3>

                      <p className="text-on-surface-variant">
                        Generate a website to see the preview.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      <RegenerateModal
        isOpen={regenerateModalOpen}
        project={project}
        submitting={regenerating}
        onClose={() => {
          if (!regenerating) {
            setRegenerateModalOpen(false)
          }
        }}
        onSubmit={handleRegenerateSubmit}
      />
    </div>
  )
}