import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopNav from '../components/layout/TopNav'
import BottomNav from '../components/layout/BottomNav'
import Footer from '../components/layout/Footer'
import { useApp } from '../context/AppContext'
import { storageService } from '../services/storage'
import { apiService } from '../services/api'

const STEPS = [
  { id: 1, label: 'Origin' },
  { id: 2, label: 'Profile' },
  { id: 3, label: 'Aesthetics' },
  { id: 4, label: 'Blueprint' },
  { id: 5, label: 'Refine' },
]

const COLORS = [
  { hex: '#7C3AED', label: 'Purple' },
  { hex: '#10B981', label: 'Emerald' },
  { hex: '#3B82F6', label: 'Blue' },
  { hex: '#F59E0B', label: 'Amber' },
  { hex: '#EC4899', label: 'Pink' },
]

const PAGES_OPTIONS = ['Home', 'Services', 'Pricing', 'About Us', 'Contact', 'Portfolio', 'Blog']

export default function CreationWizard() {
  const navigate = useNavigate()
  const { selectedTemplate, wizardData, setWizardData, setActiveProject } = useApp()
  const [step, setStep] = useState(1)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState(null)

  const template = selectedTemplate || { template_id: 'scratch', name: 'Start from scratch', isScratch: true }

  const update = (key, val) => setWizardData((prev) => ({ ...prev, [key]: val }))

  const togglePage = (page) => {
    const pages = wizardData.pages || ['Home']
    setWizardData((prev) => ({
      ...prev,
      pages: pages.includes(page) ? pages.filter((p) => p !== page) : [...pages, page],
    }))
  }

  const toggleTone = (tone) => {
    update('brandTone', wizardData.brandTone === tone ? '' : tone)
  }

  const handleGenerate = async () => {
    setGenerating(true)
    setError(null)
    try {
      const project = storageService.createProject(wizardData, template)
      const updated = storageService.updateProjectStatus(project.id, 'generating')
      setActiveProject(updated)
      navigate('/generating')
    } catch (e) {
      setError('Failed to start generation. Please try again.')
      setGenerating(false)
    }
  }

  const progress = ((step - 1) / (STEPS.length - 1)) * 100

  return (
    <div className="bg-surface font-body-base text-on-surface">
      <TopNav />

      <main className="min-h-[calc(100vh-72px)] py-12 px-4 md:px-10 max-w-5xl mx-auto">
        {/* Template indicator */}
        {template && (
          <div className="mb-6 flex items-center gap-3 text-body-sm text-on-surface-variant">
            <span className="material-symbols-outlined text-sm">auto_awesome_motion</span>
            <span>Template: <strong className="text-primary">{template.name}</strong></span>
          </div>
        )}

        {/* Stepper */}
        <div className="mb-12">
          <div className="flex items-center justify-between relative">
            <div className="absolute top-5 left-0 w-full h-0.5 bg-surface-container-highest -z-10" />
            <div
              className="absolute top-5 left-0 h-0.5 bg-secondary -z-10 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
            <div className="flex justify-between w-full">
              {STEPS.map((s) => (
                <div key={s.id} className="flex flex-col items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-mono-ui transition-all duration-300 ${
                      s.id < step
                        ? 'bg-secondary text-on-secondary'
                        : s.id === step
                        ? 'bg-secondary text-on-secondary ring-4 ring-secondary/20 scale-110'
                        : 'bg-surface-container-high text-on-surface-variant'
                    }`}
                  >
                    {s.id < step ? (
                      <span className="material-symbols-outlined text-sm">check</span>
                    ) : (
                      s.id
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-widest ${
                      s.id === step ? 'text-secondary' : 'text-on-surface-variant'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Wizard Card */}
        <div className="glass-panel rounded-xl shadow-sm p-8 md:p-12 relative overflow-hidden">
          <div className="fixed -bottom-24 -left-24 w-96 h-96 bg-secondary/5 rounded-full blur-[100px] -z-20 pointer-events-none" />
          <div className="fixed -top-24 -right-24 w-96 h-96 bg-tertiary-container/10 rounded-full blur-[100px] -z-20 pointer-events-none" />

          {/* Step 1: Origin */}
          {step === 1 && (
            <section>
              <div className="space-y-2 mb-8">
                <h1 className="font-headline-md text-headline-md text-primary">Choose your path</h1>
                <p className="text-on-surface-variant font-body-base">How do you want to start building your AI-powered website?</p>
              </div>
              <div className="grid md:grid-cols-3 gap-6">
                {[
                  { value: 'template', icon: 'auto_awesome_motion', label: 'Template', desc: 'Start with a professionally crafted structure and refine with AI.' },
                  { value: 'customize', icon: 'magic_button', label: 'Customize', desc: 'AI generates a tailored structure based on your specific needs.' },
                  { value: 'scratch', icon: 'edit_square', label: 'Scratch', desc: 'Full creative control. Define everything from the ground up.' },
                ].map((opt) => (
                  <label key={opt.value} className="group relative cursor-pointer">
                    <input
                      type="radio"
                      name="project_type"
                      className="peer sr-only"
                      checked={(wizardData.projectType || 'template') === opt.value}
                      onChange={() => update('projectType', opt.value)}
                    />
                    <div className="h-full p-6 border-2 border-outline-variant rounded-xl bg-white transition-all duration-200 peer-checked:border-secondary peer-checked:bg-secondary/5 group-hover:shadow-md">
                      <span className="material-symbols-outlined text-secondary mb-4 text-3xl block">{opt.icon}</span>
                      <h3 className="font-semibold text-body-base mb-2">{opt.label}</h3>
                      <p className="text-on-surface-variant font-body-sm text-body-sm">{opt.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </section>
          )}

          {/* Step 2: Business Profile */}
          {step === 2 && (
            <section>
              <div className="space-y-2 mb-8">
                <h1 className="font-headline-md text-headline-md text-primary">Business Profile</h1>
                <p className="text-on-surface-variant font-body-base">Tell us about the identity of your project.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
                <div className="space-y-1.5">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Business Name</label>
                  <input
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none transition-all text-body-sm"
                    placeholder="e.g. Lumina Creative"
                    value={wizardData.businessName || ''}
                    onChange={(e) => update('businessName', e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Industry</label>
                  <select
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none transition-all bg-white text-body-sm"
                    value={wizardData.industry || 'Technology & SaaS'}
                    onChange={(e) => update('industry', e.target.value)}
                  >
                    {['Technology & SaaS', 'Professional Services', 'Retail & E-commerce', 'Creative Studio', 'Restaurant', 'Real Estate', 'Legal', 'Healthcare', 'Education', 'Other'].map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Location</label>
                  <input
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none transition-all text-body-sm"
                    placeholder="City, Country"
                    value={wizardData.location || ''}
                    onChange={(e) => update('location', e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Target Audience</label>
                  <input
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none transition-all text-body-sm"
                    placeholder="e.g. Tech Founders"
                    value={wizardData.targetAudience || ''}
                    onChange={(e) => update('targetAudience', e.target.value)}
                  />
                </div>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Project Description</label>
                  <textarea
                    className="w-full p-4 rounded-lg border border-outline-variant focus:border-secondary focus:ring-4 focus:ring-secondary/10 outline-none transition-all resize-none text-body-sm"
                    placeholder="What does your business do? AI will use this to generate content."
                    rows={4}
                    value={wizardData.description || ''}
                    onChange={(e) => update('description', e.target.value)}
                  />
                </div>
              </div>
            </section>
          )}

          {/* Step 3: Visual Aesthetics */}
          {step === 3 && (
            <section>
              <div className="space-y-2 mb-8">
                <h1 className="font-headline-md text-headline-md text-primary">Visual Aesthetics</h1>
                <p className="text-on-surface-variant font-body-base">Define the look and feel of your digital presence.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-12">
                <div className="space-y-6">
                  {/* Color palette */}
                  <div className="space-y-3">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">Primary Color Palette</label>
                    <div className="flex gap-4">
                      {COLORS.map((c) => (
                        <button
                          key={c.hex}
                          onClick={() => update('primaryColor', c.hex)}
                          className={`w-12 h-12 rounded-full border-2 transition-all ${
                            (wizardData.primaryColor || '#7C3AED') === c.hex
                              ? 'border-secondary ring-offset-2 ring-2 ring-secondary/20 scale-110'
                              : 'border-outline-variant'
                          }`}
                          style={{ background: c.hex.includes('gradient') ? undefined : c.hex, backgroundImage: c.hex.includes('gradient') ? c.hex : undefined }}
                          title={c.label}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Typography */}
                  <div className="space-y-3">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">Typography Pairing</label>
                    <div className="grid grid-cols-2 gap-3">
                      {['Inter', 'Playfair'].map((font) => (
                        <button
                          key={font}
                          onClick={() => update('typography', font)}
                          className={`p-3 border rounded-lg text-left transition-all ${
                            (wizardData.typography || 'Inter') === font
                              ? 'border-secondary bg-secondary/5'
                              : 'border-outline-variant hover:border-secondary/50'
                          }`}
                        >
                          <div className={`font-bold text-lg ${font === 'Playfair' ? 'font-serif' : ''}`}>{font}</div>
                          <div className="text-xs text-on-surface-variant">{font === 'Inter' ? 'Modern & Clean' : 'Elegant & Classic'}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Brand tone */}
                  <div className="space-y-3">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">Brand Tone</label>
                    <div className="flex flex-wrap gap-2">
                      {['Professional', 'Playful', 'Minimalist', 'Luxurious', 'Bold', 'Friendly'].map((tone) => (
                        <span
                          key={tone}
                          onClick={() => toggleTone(tone)}
                          className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                            wizardData.brandTone === tone
                              ? 'bg-secondary text-on-secondary'
                              : 'bg-surface-container-high text-on-surface-variant hover:bg-secondary/20'
                          }`}
                        >
                          {tone}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Brand assets */}
                <div className="space-y-4">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Brand Assets</label>
                  <div className="border-2 border-dashed border-outline-variant rounded-xl p-8 flex flex-col items-center justify-center bg-white hover:border-secondary/50 transition-all cursor-pointer">
                    <span className="material-symbols-outlined text-4xl text-outline mb-3">upload_file</span>
                    <p className="text-sm font-medium text-primary">Upload Logo or Images</p>
                    <p className="text-xs text-on-surface-variant mt-1">PNG, JPG or SVG up to 10MB</p>
                  </div>
                  <div className="p-4 bg-surface-container-low rounded-lg border border-outline-variant/30 flex items-center gap-3">
                    <div className="w-12 h-12 bg-white border border-outline-variant rounded flex items-center justify-center">
                      <span className="material-symbols-outlined text-secondary">image</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold">Asset Preview</p>
                      <p className="text-[10px] text-on-surface-variant">AI will generate stock imagery if none provided.</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Step 4: Content Structure */}
          {step === 4 && (
            <section>
              <div className="space-y-2 mb-8">
                <h1 className="font-headline-md text-headline-md text-primary">Content Structure</h1>
                <p className="text-on-surface-variant font-body-base">Map out the pages and actions for your site.</p>
              </div>
              <div className="space-y-8">
                <div className="space-y-3">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Select Pages to Include</label>
                  <div className="flex flex-wrap gap-4">
                    {PAGES_OPTIONS.map((page) => {
                      const selected = (wizardData.pages || ['Home']).includes(page)
                      return (
                        <label key={page} className={`flex items-center gap-2 p-3 bg-white border rounded-lg cursor-pointer transition-all ${selected ? 'border-secondary' : 'border-outline-variant'}`}>
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => togglePage(page)}
                            className="rounded border-outline-variant text-secondary focus:ring-secondary"
                          />
                          <span className="font-body-sm text-body-sm">{page}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">Primary CTA Text</label>
                    <input
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary outline-none text-body-sm"
                      placeholder="e.g. Get Started Today"
                      value={wizardData.ctaText || ''}
                      onChange={(e) => update('ctaText', e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">Contact Email</label>
                    <input
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary outline-none text-body-sm"
                      type="email"
                      placeholder="hello@yourbusiness.com"
                      value={wizardData.contactEmail || ''}
                      onChange={(e) => update('contactEmail', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Step 5: Final Polish */}
          {step === 5 && (
            <section>
              <div className="space-y-2 mb-8">
                <h1 className="font-headline-md text-headline-md text-primary">Final Polish</h1>
                <p className="text-on-surface-variant font-body-base">Specific instructions for our AI generation engine.</p>
              </div>
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <label className="font-body-sm font-semibold text-primary text-body-sm block">Special AI Instructions</label>
                  <textarea
                    className="w-full p-4 rounded-lg border border-outline-variant focus:border-secondary outline-none resize-none text-body-sm"
                    placeholder="e.g. Focus on a mobile-first experience with heavy emphasis on the portfolio gallery. Use professional but approachable language."
                    rows={4}
                    value={wizardData.aiInstructions || ''}
                    onChange={(e) => update('aiInstructions', e.target.value)}
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">Default Language</label>
                    <select
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary outline-none bg-white text-body-sm"
                      value={wizardData.language || 'English (US)'}
                      onChange={(e) => update('language', e.target.value)}
                    >
                      {['English (US)', 'English (UK)', 'Spanish', 'French', 'German', 'Portuguese', 'Italian'].map((l) => (
                        <option key={l}>{l}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="font-body-sm font-semibold text-primary text-body-sm block">SEO Focus Keywords</label>
                    <input
                      className="w-full h-12 px-4 rounded-lg border border-outline-variant focus:border-secondary outline-none text-body-sm"
                      placeholder="keyword1, keyword2..."
                      value={wizardData.seoKeywords || ''}
                      onChange={(e) => update('seoKeywords', e.target.value)}
                    />
                  </div>
                </div>
                <div className="p-6 bg-secondary/5 rounded-xl border border-secondary/20 flex gap-4">
                  <span className="material-symbols-outlined text-secondary">info</span>
                  <p className="font-body-sm text-on-surface-variant text-body-sm">
                    Our AI will now analyze your inputs to generate a fully functional website draft including images, copywriting, and layout structures based on your brand identity.
                  </p>
                </div>
                {error && (
                  <div className="p-4 bg-error-container text-on-error-container rounded-lg text-body-sm">
                    {error}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Footer Controls */}
          <div className="mt-12 flex justify-between items-center pt-8 border-t border-outline-variant/30">
            <button
              onClick={() => step > 1 && setStep(step - 1)}
              className={`px-6 py-2.5 rounded-lg font-body-sm font-semibold text-on-surface-variant hover:bg-surface-container-high transition-colors flex items-center gap-2 ${step === 1 ? 'invisible' : ''}`}
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Previous
            </button>

            {step < STEPS.length ? (
              <button
                onClick={() => setStep(step + 1)}
                className="px-8 py-2.5 bg-secondary text-on-secondary rounded-lg font-body-sm font-semibold hover:bg-secondary/90 transition-all flex items-center gap-2 active:scale-95 shadow-sm shadow-secondary/20"
              >
                Next Step
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="px-8 py-2.5 bg-primary text-white rounded-lg font-body-sm font-semibold hover:opacity-90 transition-all flex items-center gap-2 active:scale-95 shadow-lg disabled:opacity-60"
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Initializing AI...
                  </>
                ) : (
                  <>
                    Generate website
                    <span className="material-symbols-outlined text-sm">rocket_launch</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
