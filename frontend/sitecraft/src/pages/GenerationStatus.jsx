import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { apiService } from '../services/api'
import { storageService } from '../services/storage'

const STEPS = [
  { label: 'Sending data to AI', icon: 'sync' },
  { label: 'Generating design', icon: 'palette' },
  { label: 'Creating content', icon: 'edit_note' },
  { label: 'Building pages', icon: 'layers' },
  { label: 'Preparing preview', icon: 'visibility' },
]

export default function GenerationStatus() {
  const navigate = useNavigate()
  const { activeProject, setActiveProject } = useApp()
  const [currentStep, setCurrentStep] = useState(0)
  const [percent, setPercent] = useState(0)
  const [currentLabel, setCurrentLabel] = useState('Initializing Engine')
  const [error, setError] = useState(null)

  const hasStarted = useRef(false)


  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true

    if (!activeProject) {
      navigate('/dashboard')
      return
    }

    const run = async () => {
      try {
        const result = await apiService.generateSite(activeProject, (progress) => {
          setCurrentStep(progress.step)
          setPercent(progress.percent)
          setCurrentLabel(progress.label)
        })

        console.log('GENERATION RESULT:', result)

        if (result.success) {
          const updated = storageService.updateProjectStatus(activeProject.id, 'generated', {
            previewUrl: result.local_screenshot_url || result.image_url || result.preview_url,
            preview_url: result.local_screenshot_url || result.image_url || result.preview_url,
            imageUrl: result.image_url || result.preview_url,
            htmlUrl: result.local_html_url || result.html_url,
            localScreenshotUrl: result.local_screenshot_url,
            localHtmlUrl: result.local_html_url,
            localOutputFolder: result.local_output_folder,
            stitchProjectId: result.stitch_project_id,
            screenId: result.screen_id,

            previewImages: result.preview_images || [],
            preview_images: result.preview_images || [],

            generation_mode: result.generation_mode,
            generationMode: result.generation_mode,

            generationResult: result,
            generatedPrompt: result.prompt,
            templateId: result.template_id,
            templatePrompt: result.template_prompt,
          })

          setActiveProject(updated)

          setTimeout(() => {
            navigate('/preview')
          }, 800)
        } else {
          throw new Error(result.message || 'Generation failed')
        }
      } catch (e) {
        setError(e.message)
        storageService.updateProjectStatus(activeProject.id, 'draft')
      }
    }

    run()
  }, [])

  const projectName = activeProject?.formData?.businessName || 'Your Website'

  return (
    <div className="bg-surface font-body-base text-on-surface overflow-hidden min-h-screen">
      {/* Background glow */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-tertiary-container/10 rounded-full blur-[100px]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 w-full flex justify-between items-center px-4 md:px-10 py-4 max-w-[1440px] mx-auto z-50">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>bolt</span>
          <span className="font-display-lg text-headline-md tracking-tighter text-primary">AIGenius</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-on-surface-variant font-body-sm text-body-sm bg-surface-container-high px-3 py-1 rounded-full">
            Project: {projectName}
          </span>
        </div>
      </header>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4 md:px-0">
        <div className="w-full max-w-2xl">
          <div className="glass-panel rounded-xl p-8 md:p-12 shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-outline-variant/30 relative overflow-hidden">

            {/* Status Header */}
            <div className="text-center mb-10">
              <h1 className="text-[32px] md:text-[48px] font-bold leading-tight tracking-tight text-primary mb-2">
                {error ? 'Generation failed' : 'Magically building...'}
              </h1>
              <p className="font-body-base text-body-base text-on-surface-variant opacity-80">
                {error ? error : 'Our AI is orchestrating your digital masterpiece.'}
              </p>
            </div>

            {!error && (
              <>
                {/* Progress Bar */}
                <div className="mb-12">
                  <div className="flex justify-between items-end mb-3">
                    <span className="font-mono-ui text-mono-ui text-secondary font-bold">{percent}%</span>
                    <span className="font-label-caps text-label-caps text-on-primary-container tracking-widest uppercase">{currentLabel}</span>
                  </div>
                  <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden relative">
                    <div
                      className="h-full bg-secondary-container shimmer-bar transition-all duration-700 ease-out rounded-full"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>

                {/* Step List */}
                <div className="grid grid-cols-1 gap-4">
                  {STEPS.map((s, i) => {
                    const isDone = i < currentStep
                    const isActive = i === currentStep
                    const isPending = i > currentStep

                    return (
                      <div
                        key={s.label}
                        className={`flex items-center justify-between p-4 rounded-lg border transition-all duration-500 ${
                          isActive
                            ? 'bg-surface-container-lowest border-secondary/20 shadow-md opacity-100'
                            : isDone
                            ? 'bg-surface-container-lowest border-transparent opacity-80'
                            : 'bg-surface-container-low/50 border-transparent opacity-50'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`flex items-center justify-center w-10 h-10 rounded-full transition-all ${
                              isDone
                                ? 'bg-tertiary-fixed text-on-tertiary-container'
                                : isActive
                                ? 'bg-secondary-fixed text-secondary'
                                : 'bg-surface-container-high text-on-surface-variant'
                            }`}
                          >
                            {isDone ? (
                              <span className="material-symbols-outlined text-[20px]">check_circle</span>
                            ) : isActive ? (
                              <span className="material-symbols-outlined text-[20px] animate-spin">sync</span>
                            ) : (
                              <span className="material-symbols-outlined text-[20px]">{s.icon}</span>
                            )}
                          </div>
                          <span className="font-body-base text-body-base font-medium">{s.label}</span>
                        </div>
                        <span
                          className={`font-mono-ui text-mono-ui ${
                            isDone
                              ? 'text-on-tertiary-container'
                              : isActive
                              ? 'text-secondary'
                              : 'text-outline opacity-50'
                          }`}
                        >
                          {isDone ? 'Completed' : isActive ? 'In Progress' : 'Queued'}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {/* Pro tip */}
                <div className="mt-10 p-4 border-t border-outline-variant/20 flex gap-3 items-start">
                  <span className="material-symbols-outlined text-secondary-container text-[20px]">auto_awesome</span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    <span className="font-bold text-on-surface">Pro Tip:</span> AIGenius optimizes your site for mobile, desktop, and tablets automatically during this build phase.
                  </p>
                </div>
              </>
            )}

            {error && (
              <div className="flex flex-col items-center gap-4 mt-4">
                <button
                  onClick={() => navigate('/wizard')}
                  className="px-8 py-3 bg-secondary text-white rounded-xl font-semibold hover:brightness-110 transition-all"
                >
                  Back to Wizard
                </button>
                <button
                  onClick={() => navigate('/dashboard')}
                  className="text-on-surface-variant text-body-sm hover:text-primary transition-colors"
                >
                  Go to Dashboard
                </button>
              </div>
            )}
          </div>

          <div className="mt-8 text-center">
            <p className="font-body-sm text-body-sm text-outline-variant">© 2024 AIGenius SaaS. Finalizing assets...</p>
          </div>
        </div>
      </main>
    </div>
  )
}
