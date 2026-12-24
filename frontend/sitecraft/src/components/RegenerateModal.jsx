import { useEffect, useMemo, useState } from 'react'

const COLOR_OPTIONS = [
  { hex: '#7C3AED', label: 'Purple' },
  { hex: '#10B981', label: 'Emerald' },
  { hex: '#3B82F6', label: 'Blue' },
  { hex: '#F59E0B', label: 'Amber' },
  { hex: '#EC4899', label: 'Pink' },
  { hex: '#556B2F', label: 'Olive' },
]

const TYPOGRAPHY_OPTIONS = [
  'Inter',
  'Playfair',
]

const BRAND_TONE_OPTIONS = [
  'Professional',
  'Playful',
  'Minimalist',
  'Luxurious',
  'Bold',
  'Friendly',
]

const PAGE_OPTIONS = [
  'Home',
  'Services',
  'Menu',
  'Pricing',
  'About Us',
  'Contact',
  'Gallery',
  'Portfolio',
  'Blog',
  'FAQ',
  'Reservations',
]

const TABS = [
  {
    id: 'visual',
    label: 'Visual',
    icon: 'palette',
  },
  {
    id: 'structure',
    label: 'Structure',
    icon: 'account_tree',
  },
  {
    id: 'instructions',
    label: 'Instructions',
    icon: 'edit_note',
  },
  {
    id: 'magic',
    label: 'Magic Tool',
    icon: 'auto_fix_high',
  },
]

function arraysEqual(first = [], second = []) {
  if (first.length !== second.length) return false

  return first.every((value, index) => value === second[index])
}

export default function RegenerateModal({
  isOpen,
  project,
  submitting = false,
  onClose,
  onSubmit,
}) {
  const originalData = project?.formData || {}

  const [activeTab, setActiveTab] = useState('visual')

  const [form, setForm] = useState({
    primaryColor: '#7C3AED',
    typography: 'Inter',
    brandTone: 'Professional',
    pages: ['Home'],
    ctaText: '',
    contactEmail: '',
    language: 'English (US)',
    seoKeywords: '',
    aiInstructions: '',
    magicInstructions: '',
  })

  useEffect(() => {
    if (!isOpen) return

    setActiveTab('visual')

    setForm({
      primaryColor:
        originalData.primaryColor ||
        '#7C3AED',

      typography:
        originalData.typography ||
        'Inter',

      brandTone:
        originalData.brandTone ||
        'Professional',

      pages:
        Array.isArray(originalData.pages) &&
        originalData.pages.length > 0
          ? originalData.pages
          : ['Home'],

      ctaText:
        originalData.ctaText ||
        '',

      contactEmail:
        originalData.contactEmail ||
        '',

      language:
        originalData.language ||
        'English (US)',

      seoKeywords:
        originalData.seoKeywords ||
        '',

      aiInstructions:
        originalData.aiInstructions ||
        '',

      magicInstructions: '',
    })
  }, [isOpen, project])

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }))
  }

  const togglePage = (page) => {
    setForm((previous) => {
      const currentPages = previous.pages || []

      const nextPages = currentPages.includes(page)
        ? currentPages.filter(
            (currentPage) => currentPage !== page
          )
        : [...currentPages, page]

      return {
        ...previous,
        pages: nextPages,
      }
    })
  }

  const changes = useMemo(() => {
    const originalPages =
      Array.isArray(originalData.pages) &&
      originalData.pages.length > 0
        ? originalData.pages
        : ['Home']

    const addedPages = form.pages.filter(
      (page) => !originalPages.includes(page)
    )

    const removedPages = originalPages.filter(
      (page) => !form.pages.includes(page)
    )

    const visualChanges = {}

    if (
      form.primaryColor !==
      (originalData.primaryColor || '#7C3AED')
    ) {
      visualChanges.primary_color = {
        old:
          originalData.primaryColor ||
          '#7C3AED',
        new: form.primaryColor,
      }
    }

    if (
      form.typography !==
      (originalData.typography || 'Inter')
    ) {
      visualChanges.typography = {
        old:
          originalData.typography ||
          'Inter',
        new: form.typography,
      }
    }

    if (
      form.brandTone !==
      (originalData.brandTone || 'Professional')
    ) {
      visualChanges.brand_tone = {
        old:
          originalData.brandTone ||
          'Professional',
        new: form.brandTone,
      }
    }

    const structureChanges = {}

    if (
      !arraysEqual(
        originalPages,
        form.pages
      )
    ) {
      structureChanges.pages = {
        old: originalPages,
        new: form.pages,
        added: addedPages,
        removed: removedPages,
      }
    }

    if (
      form.ctaText !==
      (originalData.ctaText || '')
    ) {
      structureChanges.cta_text = {
        old:
          originalData.ctaText ||
          '',
        new: form.ctaText,
      }
    }

    if (
      form.contactEmail !==
      (originalData.contactEmail || '')
    ) {
      structureChanges.contact_email = {
        old:
          originalData.contactEmail ||
          '',
        new: form.contactEmail,
      }
    }

    const instructionChanges = {}

    if (
      form.language !==
      (originalData.language || 'English (US)')
    ) {
      instructionChanges.language = {
        old:
          originalData.language ||
          'English (US)',
        new: form.language,
      }
    }

    if (
      form.seoKeywords !==
      (originalData.seoKeywords || '')
    ) {
      instructionChanges.seo_keywords = {
        old:
          originalData.seoKeywords ||
          '',
        new: form.seoKeywords,
      }
    }

    if (
      form.aiInstructions !==
      (originalData.aiInstructions || '')
    ) {
      instructionChanges.ai_instructions = {
        old:
          originalData.aiInstructions ||
          '',
        new: form.aiInstructions,
      }
    }

    return {
      visual: visualChanges,
      structure: structureChanges,
      instructions: instructionChanges,
      magic: form.magicInstructions.trim(),
    }
  }, [form, originalData])

  const hasVisualChanges =
    Object.keys(changes.visual).length > 0

  const hasStructureChanges =
    Object.keys(changes.structure).length > 0

  const hasInstructionChanges =
    Object.keys(changes.instructions).length > 0

  const hasMagicInstructions =
    Boolean(changes.magic)

  const hasChanges =
    hasVisualChanges ||
    hasStructureChanges ||
    hasInstructionChanges ||
    hasMagicInstructions

  const getRegenerationType = () => {
    const changedGroups = [
      hasVisualChanges,
      hasStructureChanges,
      hasInstructionChanges,
      hasMagicInstructions,
    ].filter(Boolean).length

    if (
      hasMagicInstructions &&
      changedGroups === 1
    ) {
      return 'magic'
    }

    if (
      hasVisualChanges &&
      changedGroups === 1
    ) {
      return 'visual'
    }

    if (
      hasStructureChanges &&
      changedGroups === 1
    ) {
      return 'structure'
    }

    if (
      hasInstructionChanges &&
      changedGroups === 1
    ) {
      return 'instructions'
    }

    return 'combined'
  }

  const handleSubmit = () => {
    if (!hasChanges || submitting) return

    const regenerationPayload = {
      regeneration_type:
        getRegenerationType(),

      change_source:
        hasMagicInstructions
          ? 'magic_tool'
          : 'regenerate_modal',

      current_state: {
        primary_color:
          originalData.primaryColor ||
          '#7C3AED',

        typography:
          originalData.typography ||
          'Inter',

        brand_tone:
          originalData.brandTone ||
          'Professional',

        pages:
          Array.isArray(originalData.pages)
            ? originalData.pages
            : ['Home'],

        cta_text:
          originalData.ctaText ||
          '',

        contact_email:
          originalData.contactEmail ||
          '',

        language:
          originalData.language ||
          'English (US)',

        seo_keywords:
          originalData.seoKeywords ||
          '',

        ai_instructions:
          originalData.aiInstructions ||
          '',
      },

      requested_state: {
        primary_color:
          form.primaryColor,

        typography:
          form.typography,

        brand_tone:
          form.brandTone,

        pages:
          form.pages,

        cta_text:
          form.ctaText,

        contact_email:
          form.contactEmail,

        language:
          form.language,

        seo_keywords:
          form.seoKeywords,

        ai_instructions:
          form.aiInstructions,
      },

      changes,

      preserve: [
        'business_identity',
        'business_facts',
        'template_reference',
        'unmodified_fields',
      ],
    }

    onSubmit(regenerationPayload)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close regeneration modal"
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      <div className="relative w-full max-w-4xl max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-outline-variant/30 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between gap-6 px-6 md:px-8 py-6 border-b border-outline-variant/20 bg-surface-container-lowest">
          <div>
            <div className="flex items-center gap-2 text-secondary mb-2">
              <span className="material-symbols-outlined">
                auto_awesome
              </span>

              <span className="text-xs font-bold uppercase tracking-widest">
                AI regeneration
              </span>
            </div>

            <h2 className="text-2xl font-bold text-primary">
              Regenerate website
            </h2>

            <p className="text-on-surface-variant mt-1">
              Choose only the elements that you want to modify.
              Everything else will be preserved.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container-highest transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined">
              close
            </span>
          </button>
        </div>

        {/* Project information */}
        <div className="px-6 md:px-8 py-4 bg-secondary/5 border-b border-secondary/10">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <div>
              <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                Project
              </span>

              <p className="font-semibold text-primary">
                {originalData.businessName ||
                  'Generated website'}
              </p>
            </div>

            <div>
              <span className="text-xs uppercase tracking-wider text-on-surface-variant">
                Template
              </span>

              <p className="font-semibold text-primary">
                {project?.templateName ||
                  'No template'}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 md:px-8 pt-5 border-b border-outline-variant/20">
          <div className="flex gap-2 overflow-x-auto">
            {TABS.map((tab) => {
              const isActive =
                activeTab === tab.id

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                  className={`flex items-center gap-2 px-4 py-3 rounded-t-xl border-b-2 whitespace-nowrap transition-colors ${
                    isActive
                      ? 'border-secondary text-secondary bg-secondary/5'
                      : 'border-transparent text-on-surface-variant hover:text-secondary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {tab.icon}
                  </span>

                  <span className="font-semibold text-sm">
                    {tab.label}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 md:px-8 py-6 custom-scrollbar">
          {activeTab === 'visual' && (
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-primary">
                  Visual changes
                </h3>

                <p className="text-sm text-on-surface-variant mt-1">
                  Change colors, typography or brand tone without
                  modifying the business information.
                </p>
              </div>

              {/* Color */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-primary">
                  Primary color
                </label>

                <div className="flex flex-wrap gap-4">
                  {COLOR_OPTIONS.map((color) => {
                    const selected =
                      form.primaryColor === color.hex

                    return (
                      <button
                        key={color.hex}
                        type="button"
                        title={color.label}
                        onClick={() =>
                          updateField(
                            'primaryColor',
                            color.hex
                          )
                        }
                        className={`w-12 h-12 rounded-full border-2 transition-all ${
                          selected
                            ? 'border-secondary ring-4 ring-secondary/15 scale-110'
                            : 'border-outline-variant hover:scale-105'
                        }`}
                        style={{
                          backgroundColor:
                            color.hex,
                        }}
                      />
                    )
                  })}
                </div>

                <div className="flex items-center gap-3 max-w-xs">
                  <input
                    type="color"
                    value={form.primaryColor}
                    onChange={(event) =>
                      updateField(
                        'primaryColor',
                        event.target.value
                      )
                    }
                    className="w-12 h-12 rounded-lg border border-outline-variant bg-white cursor-pointer"
                  />

                  <input
                    value={form.primaryColor}
                    onChange={(event) =>
                      updateField(
                        'primaryColor',
                        event.target.value
                      )
                    }
                    className="flex-1 h-12 px-4 rounded-lg border border-outline-variant outline-none focus:border-secondary"
                  />
                </div>
              </div>

              {/* Typography */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-primary">
                  Typography
                </label>

                <div className="grid sm:grid-cols-2 gap-3">
                  {TYPOGRAPHY_OPTIONS.map((font) => {
                    const selected =
                      form.typography === font

                    return (
                      <button
                        key={font}
                        type="button"
                        onClick={() =>
                          updateField(
                            'typography',
                            font
                          )
                        }
                        className={`p-4 rounded-xl border text-left transition-all ${
                          selected
                            ? 'border-secondary bg-secondary/5'
                            : 'border-outline-variant hover:border-secondary/50'
                        }`}
                      >
                        <div
                          className={`text-lg font-bold ${
                            font === 'Playfair'
                              ? 'font-serif'
                              : ''
                          }`}
                        >
                          {font}
                        </div>

                        <div className="text-xs text-on-surface-variant mt-1">
                          {font === 'Playfair'
                            ? 'Elegant and classic'
                            : 'Modern and clean'}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Tone */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-primary">
                  Brand tone
                </label>

                <div className="flex flex-wrap gap-2">
                  {BRAND_TONE_OPTIONS.map((tone) => {
                    const selected =
                      form.brandTone === tone

                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() =>
                          updateField(
                            'brandTone',
                            tone
                          )
                        }
                        className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors ${
                          selected
                            ? 'bg-secondary text-on-secondary'
                            : 'bg-surface-container-high text-on-surface-variant hover:bg-secondary/15'
                        }`}
                      >
                        {tone}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'structure' && (
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-primary">
                  Structure changes
                </h3>

                <p className="text-sm text-on-surface-variant mt-1">
                  Add or remove pages and modify the main call to
                  action.
                </p>
              </div>

              {/* Pages */}
              <div className="space-y-3">
                <label className="block text-sm font-semibold text-primary">
                  Pages and sections
                </label>

                <div className="flex flex-wrap gap-3">
                  {PAGE_OPTIONS.map((page) => {
                    const selected =
                      form.pages.includes(page)

                    return (
                      <label
                        key={page}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                          selected
                            ? 'border-secondary bg-secondary/5'
                            : 'border-outline-variant bg-white'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selected}
                          onChange={() =>
                            togglePage(page)
                          }
                          className="rounded border-outline-variant text-secondary focus:ring-secondary"
                        />

                        <span className="text-sm">
                          {page}
                        </span>
                      </label>
                    )
                  })}
                </div>

                {form.pages.length === 0 && (
                  <p className="text-sm text-error">
                    Select at least one page.
                  </p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-primary">
                    Primary CTA
                  </label>

                  <input
                    value={form.ctaText}
                    onChange={(event) =>
                      updateField(
                        'ctaText',
                        event.target.value
                      )
                    }
                    placeholder="Reserve a Table"
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant outline-none focus:border-secondary"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-primary">
                    Contact email
                  </label>

                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(event) =>
                      updateField(
                        'contactEmail',
                        event.target.value
                      )
                    }
                    placeholder="hello@business.com"
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant outline-none focus:border-secondary"
                  />
                </div>
              </div>

              {(changes.structure.pages?.added?.length > 0 ||
                changes.structure.pages?.removed?.length > 0) && (
                <div className="p-4 rounded-xl bg-surface-container-low border border-outline-variant/30">
                  <h4 className="text-sm font-bold text-primary mb-3">
                    Detected structural changes
                  </h4>

                  {changes.structure.pages?.added?.length >
                    0 && (
                    <p className="text-sm text-on-surface-variant">
                      <strong>Add:</strong>{' '}
                      {changes.structure.pages.added.join(
                        ', '
                      )}
                    </p>
                  )}

                  {changes.structure.pages?.removed?.length >
                    0 && (
                    <p className="text-sm text-on-surface-variant mt-1">
                      <strong>Remove:</strong>{' '}
                      {changes.structure.pages.removed.join(
                        ', '
                      )}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'instructions' && (
            <div className="space-y-8">
              <div>
                <h3 className="text-lg font-bold text-primary">
                  AI instructions
                </h3>

                <p className="text-sm text-on-surface-variant mt-1">
                  Refine the content, language and SEO direction.
                </p>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-primary">
                  Additional instructions
                </label>

                <textarea
                  rows={6}
                  value={form.aiInstructions}
                  onChange={(event) =>
                    updateField(
                      'aiInstructions',
                      event.target.value
                    )
                  }
                  placeholder="Describe how the new version should look or behave."
                  className="w-full p-4 rounded-xl border border-outline-variant outline-none focus:border-secondary resize-none"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-primary">
                    Language
                  </label>

                  <select
                    value={form.language}
                    onChange={(event) =>
                      updateField(
                        'language',
                        event.target.value
                      )
                    }
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant outline-none focus:border-secondary bg-white"
                  >
                    {[
                      'English (US)',
                      'English (UK)',
                      'Spanish',
                      'French',
                      'German',
                      'Portuguese',
                      'Italian',
                    ].map((language) => (
                      <option key={language}>
                        {language}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-primary">
                    SEO keywords
                  </label>

                  <input
                    value={form.seoKeywords}
                    onChange={(event) =>
                      updateField(
                        'seoKeywords',
                        event.target.value
                      )
                    }
                    placeholder="keyword 1, keyword 2"
                    className="w-full h-12 px-4 rounded-lg border border-outline-variant outline-none focus:border-secondary"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'magic' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-primary">
                  Magic Tool
                </h3>

                <p className="text-sm text-on-surface-variant mt-1">
                  Describe a free-form change. The AI will determine
                  whether it affects design, content or structure.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-primary-container text-on-primary-container">
                <div className="flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined">
                    auto_fix_high
                  </span>

                  <span className="text-sm font-bold uppercase tracking-wider">
                    Describe your change
                  </span>
                </div>

                <textarea
                  rows={8}
                  value={form.magicInstructions}
                  onChange={(event) =>
                    updateField(
                      'magicInstructions',
                      event.target.value
                    )
                  }
                  placeholder={`Examples:

Add a testimonials section below the menu.

Remove the Contact section.

Replace Pricing with a featured dishes section.

Make the hero brighter and more minimal.`}
                  className="w-full p-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder:text-white/50 outline-none focus:border-white/50 resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 md:px-8 py-5 border-t border-outline-variant/20 bg-surface-container-lowest flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="text-sm text-on-surface-variant">
            {hasChanges ? (
              <span className="flex items-center gap-2 text-[#2E7D32]">
                <span className="material-symbols-outlined text-[18px]">
                  check_circle
                </span>

                Changes detected
              </span>
            ) : (
              'Modify at least one field before generating.'
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-5 py-3 rounded-xl bg-surface-container-high text-on-surface-variant font-semibold hover:bg-surface-container-highest transition-colors disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                !hasChanges ||
                submitting ||
                form.pages.length === 0
              }
              className="px-6 py-3 rounded-xl bg-primary text-on-primary font-bold shadow-lg hover:opacity-90 transition-all disabled:opacity-40 flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  Generate variation
                  <span className="material-symbols-outlined text-[18px]">
                    auto_awesome
                  </span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}