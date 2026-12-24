import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopNav from '../components/layout/TopNav'
import Sidebar from '../components/layout/Sidebar'
import BottomNav from '../components/layout/BottomNav'
import Footer from '../components/layout/Footer'
import { useApp } from '../context/AppContext'
import { TEMPLATES, CATEGORIES } from '../data/templates'

export default function TemplateGallery() {
  const navigate = useNavigate()
  const { setSelectedTemplate } = useApp()
  const [activeCategory, setActiveCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [previewTemplate, setPreviewTemplate] = useState(null)

  const filtered = TEMPLATES.filter((t) => {
    const matchCat = activeCategory === 'All' || t.category === activeCategory || t.isScratch
    const matchSearch =
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      (t.category || '').toLowerCase().includes(search.toLowerCase())

    return matchCat && matchSearch
  })

  const handleSelect = (template) => {
    setSelectedTemplate(template)
    navigate('/wizard')
  }

  return (
    <div className="bg-surface text-on-surface font-body-base min-h-screen">
      <TopNav />
      <Sidebar />

      <main className="lg:pl-[280px] pt-8 pb-32 px-4 md:px-10">
        <div className="max-w-6xl mx-auto">
          <div className="mb-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <span className="text-secondary font-mono-ui text-mono-ui uppercase tracking-wider mb-2 block">
                  Premium Library
                </span>
                <h1 className="text-[32px] md:text-[48px] font-bold leading-tight tracking-tight text-primary mb-4">
                  Choose your blueprint.
                </h1>
                <p className="text-on-surface-variant font-body-base text-body-base max-w-2xl">
                  Select from our curated collection of industry-specific templates, or let AI generate a custom layout tailored to your unique brand voice.
                </p>
              </div>

              <div className="flex items-center gap-3 flex-shrink-0">
                <div className="relative">
                  <input
                    className="pl-10 pr-4 py-2.5 bg-surface-container-low border-none rounded-lg font-body-sm text-body-sm focus:ring-2 focus:ring-secondary/20 w-full md:w-64 outline-none"
                    placeholder="Search industries..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                    search
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-8 overflow-x-auto scrollbar-hide pb-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-body-sm font-semibold whitespace-nowrap transition-all ${
                    activeCategory === cat
                      ? 'bg-secondary text-white shadow-sm'
                      : 'bg-surface-container-high text-on-surface-variant hover:bg-surface-variant'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
            {filtered.map((template) =>
              template.isScratch ? (
                <ScratchCard
                  key={template.template_id}
                  onSelect={() => handleSelect(template)}
                />
              ) : (
                <TemplateCard
                  key={template.template_id}
                  template={template}
                  onSelect={() => handleSelect(template)}
                  onPreview={() => setPreviewTemplate(template)}
                />
              )
            )}
          </div>
        </div>
      </main>

      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onSelect={() => handleSelect(previewTemplate)}
        />
      )}

      <Footer withSidebarOffset />
      <BottomNav />
    </div>
  )
}

function ScratchCard({ onSelect }) {
  return (
    <div
      onClick={onSelect}
      className="group relative flex flex-col items-center justify-center border-2 border-dashed border-outline-variant/50 rounded-[24px] p-10 hover:border-secondary hover:bg-secondary-fixed/10 transition-all duration-300 cursor-pointer min-h-[420px]"
    >
      <div className="w-20 h-20 rounded-full bg-surface-container flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-secondary-container transition-all">
        <span className="material-symbols-outlined text-[40px] text-on-surface-variant group-hover:text-on-secondary-container">
          add
        </span>
      </div>

      <h3 className="font-headline-md text-headline-md text-primary mb-2">
        Start from scratch
      </h3>

      <p className="text-on-surface-variant text-center font-body-sm text-body-sm px-6">
        A blank canvas with pre-configured AI global styles. Perfect for unique custom visions.
      </p>

      <button className="mt-8 px-8 py-3 bg-primary text-on-primary rounded-full font-body-sm text-body-sm font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
        Create New
      </button>
    </div>
  )
}

function TemplateCard({ template, onSelect, onPreview }) {
  return (
    <div className="group bg-surface-container-lowest border border-outline-variant/30 rounded-[24px] overflow-hidden hover:shadow-xl transition-all duration-500 flex flex-col">
      <div className="relative h-60 overflow-hidden">
        <img
          src={template.thumbnail}
          alt={template.name}
          className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-700"
        />

        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-secondary font-label-caps text-label-caps shadow-sm">
            {template.category}
          </span>
        </div>

        {template.tier === 'pro' && (
          <div className="absolute top-4 right-4">
            <span className="px-2 py-0.5 bg-secondary text-white rounded-full text-[10px] font-bold uppercase">
              PRO
            </span>
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col flex-grow">
        <h3 className="font-headline-md text-headline-md text-primary mb-2">
          {template.name}
        </h3>

        <p className="text-on-surface-variant font-body-sm text-body-sm mb-6">
          {template.description}
        </p>

        <div className="mt-auto flex items-center gap-3">
          <button
            onClick={onSelect}
            className="flex-1 py-3 px-4 bg-secondary text-on-secondary rounded-xl font-body-sm text-body-sm font-semibold hover:bg-secondary-container transition-colors"
          >
            Use this template
          </button>

          <button
            onClick={onPreview}
            className="w-12 h-12 flex items-center justify-center border border-outline-variant rounded-xl hover:bg-surface-container-high transition-colors"
            title="View sections"
          >
            <span className="material-symbols-outlined text-[20px]">
              visibility
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}

function TemplatePreviewModal({ template, onClose, onSelect }) {

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 md:p-8">
      <div className="bg-surface rounded-[28px] w-full max-w-6xl max-h-[90vh] overflow-hidden shadow-2xl border border-outline-variant/30 flex flex-col">
        <div className="p-6 border-b border-outline-variant/20 flex items-start justify-between gap-6">
          <div>
            <span className="text-secondary font-mono-ui text-mono-ui uppercase tracking-wider mb-2 block">
              {template.category}
            </span>

            <h2 className="text-[28px] md:text-[36px] font-bold text-primary tracking-tight">
              {template.name}
            </h2>

            <p className="text-on-surface-variant mt-2 max-w-2xl">
              {template.description}
            </p>
          </div>

          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-variant transition-colors shrink-0"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl overflow-hidden">

            <div className="bg-surface-container-low px-4 py-3 border-b border-outline-variant/20">
              <h3 className="font-semibold text-primary">
                {template.name}
              </h3>
            </div>

            <div className="h-[70vh] overflow-hidden bg-[#ececec]">
              {template.previewHtml ? (
                <iframe
                  src={template.previewHtml}
                  title={template.name}
                  className="w-full h-full border-0 bg-white"
                />
              ) : (
                <img
                  src={template.thumbnail}
                  alt={template.name}
                  className="w-full h-auto block"
                />
              )}
            </div>

          </div>
        </div>

        <div className="p-6 border-t border-outline-variant/20 flex flex-col sm:flex-row justify-end gap-3 bg-surface-container-lowest">
          <button
            onClick={onClose}
            className="px-6 py-3 rounded-xl bg-surface-container-high text-on-surface-variant font-semibold hover:bg-surface-variant transition-colors"
          >
            Close
          </button>

          <button
            onClick={onSelect}
            className="px-6 py-3 rounded-xl bg-secondary text-on-secondary font-semibold hover:bg-secondary-container transition-colors"
          >
            Use this template
          </button>
        </div>
      </div>
    </div>
  )
}