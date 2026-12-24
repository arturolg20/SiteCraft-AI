import { useNavigate } from 'react-router-dom'
import TopNav from '../components/layout/TopNav'
import BottomNav from '../components/layout/BottomNav'
import Footer from '../components/layout/Footer'

const FEATURES = [
  {
    title: 'Prompt-to-Website',
    desc: 'Just type "A portfolio for a photographer based in Berlin with a dark aesthetic" and watch AIGenius build the layout, select the fonts, and generate relevant copy.',
    icon: 'auto_fix_high',
    wide: true,
    dark: false,
  },
  {
    title: 'Smart Styling',
    desc: 'Change colors and typography across your entire site with one click. Our AI ensures perfect accessibility and contrast ratios.',
    icon: 'brush',
    wide: false,
    dark: false,
  },
  { title: 'Lighthouse 100', desc: 'Generated sites are optimized for core web vitals and blazing fast performance by default.', icon: 'speed', small: true },
  { title: 'AI SEO Ready', desc: 'Automatic meta-tag generation and semantic HTML structure that search engines love.', icon: 'travel_explore', small: true },
  { title: '1-Click Deploy', desc: 'Publish to our edge network or export clean React/Tailwind code to your own stack.', icon: 'cloud_done', small: true },
]

const SHOWCASE = [
  { name: 'Nebula SaaS', tier: 'PRO', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBGHnG7mt_84NUK-8Iy6o4kzKXZu8iwyjurz6jBVvundeWiVQ_5jBt7bxmqVhHxJQxM-OgSzb3aT4fQlfdsmW1d5uh4osBzywsgaarmDcN8YWigWgHImgOd9YK_FQ0oQGNOl3kcec-BzGcZG-zB_hpaQZs93BCSWN4AndYxSpqjaSxGdyIrP1wg9Wg2WuUuU6yNQqmtohJteEzRCxafKo84PGOqcQjkNCzRGEhrjlYyFeWXTiyAEaIPBkvhQBPpkPdbjdQJJKCeMJo' },
  { name: 'Prism Agency', tier: 'FREE', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCWmya64manH1YwgG4Fyj6FDvbjEiv2npE7bAxJDI_ItT-FUBIlwtKd0xAYKqMGXWkMWMmM7c8lcdsUl1S2yIXdXPcTaquJOAp9SWvuox9fcpsT2mVXW7gmkBcNLWju9evi5X_dAMHoFBN_jy4SNeLQPafmQjybRbfPRUeJPSUzgGS0EN6fm_JhL4QIYdmHArPjLgAsSMmIhr6dSPLkXf5yggl6mOSg5N2qsSuuejV5MaeI8A1CR8_wdoFvGTIW0KX9DWFG_Sv_kOE' },
  { name: 'Insight Analytics', tier: 'PRO', img: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB9bJNTqENwnmdeLI6Gkt1a3K1GKBS814POYPb-rPLnPI0FzUsX7LNtSGBdmV-XVvxX4wGGFqkIRrfUfGTDCh3UjYnXBV2F5PoYj93uTehqlQ5CdJFq_Y4Objj-UhCgbsSteo3xK1ioWet1pfuQfV6NcXGXbqmwir-7x-Mg55P5YJRucHtyx-N9LUHwfGjfmN5YbS_rgENQUcGUzDP82stc9he6HCl1lpacNNq2KPPBtQ_e-3af37vrrFLTM7glUxLynfkUk8_-4hg' },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="bg-surface text-on-surface font-body-base antialiased overflow-x-hidden">
      <TopNav variant="landing" />

      <main>
        {/* Hero */}
        <section className="relative pt-16 pb-24 md:pt-24 md:pb-32 px-4 md:px-10 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
            <div className="absolute top-20 left-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-[120px]" />
            <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-tertiary-container/10 rounded-full blur-[100px]" />
          </div>

          <div className="max-w-4xl mx-auto text-center relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/10 border border-secondary/20 text-secondary font-mono-ui text-mono-ui mb-6">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
              <span>AI-POWERED DESIGN ENGINE 2.0</span>
            </div>
            <h1 className="text-[32px] md:text-[48px] font-bold leading-tight tracking-tight text-primary mb-6">
              Create your dream website{' '}
              <span className="text-secondary">in seconds</span> with AI
            </h1>
            <p className="text-on-surface-variant text-body-base max-w-2xl mx-auto mb-10 leading-relaxed">
              Choose from professional templates or build from scratch with a simple prompt. Our intelligent system handles the code, the assets, and the responsiveness.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => navigate('/templates')}
                className="w-full sm:w-auto px-8 py-4 bg-secondary text-white font-bold rounded-xl shadow-lg hover:shadow-secondary/25 hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
              >
                Start creating your website
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button
                onClick={() => navigate('/templates')}
                className="w-full sm:w-auto px-8 py-4 bg-white border border-outline-variant/60 text-primary font-bold rounded-xl hover:bg-surface-container-low transition-all"
              >
                Explore templates
              </button>
            </div>
          </div>

          {/* Dashboard Preview Mockup */}
          <div className="mt-20 max-w-[1440px] mx-auto relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-secondary to-tertiary-container rounded-[2rem] blur opacity-20 group-hover:opacity-30 transition duration-1000" />
            <div className="relative bg-white border border-outline-variant/30 rounded-[1.5rem] shadow-2xl overflow-hidden glass-panel">
              {/* Toolbar */}
              <div className="h-14 border-b border-outline-variant/20 flex items-center justify-between px-6 bg-surface-container-lowest">
                <div className="flex items-center gap-4">
                  <div className="flex gap-1.5">
                    <div className="w-3 h-3 rounded-full bg-error/20 border border-error/40" />
                    <div className="w-3 h-3 rounded-full bg-secondary/20 border border-secondary/40" />
                    <div className="w-3 h-3 rounded-full bg-on-primary-container/20 border border-outline/40" />
                  </div>
                  <div className="h-6 w-px bg-outline-variant/30 mx-2" />
                  <div className="flex items-center gap-2 text-on-surface-variant font-mono-ui text-mono-ui">
                    <span className="material-symbols-outlined text-sm">language</span>
                    project-nebula.example.invalid
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button className="p-2 text-on-surface-variant hover:bg-surface-container transition-colors rounded-lg">
                    <span className="material-symbols-outlined">devices</span>
                  </button>
                  <button
                    onClick={() => navigate('/templates')}
                    className="px-3 py-1.5 bg-primary text-white rounded-lg text-body-sm font-semibold flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-sm">rocket_launch</span>
                    Publish
                  </button>
                </div>
              </div>
              {/* Content shell */}
              <div className="flex h-[500px]">
                <div className="w-64 border-r border-outline-variant/10 bg-surface-container-low p-4 hidden md:block">
                  <div className="space-y-4">
                    <div className="p-3 bg-white rounded-lg shadow-sm border border-outline-variant/20">
                      <span className="text-label-caps font-label-caps text-on-surface-variant block mb-2">ACTIVE COMPONENT</span>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded bg-secondary/10 flex items-center justify-center">
                          <span className="material-symbols-outlined text-secondary text-sm">view_quilt</span>
                        </div>
                        <span className="font-body-sm text-body-sm font-semibold">Hero Section</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      {['Styles', 'Assets', 'Settings'].map((item, i) => (
                        <div key={item} className={`flex items-center gap-3 px-3 py-2 rounded-lg font-body-sm text-body-sm transition-colors cursor-pointer ${i === 0 ? 'text-secondary bg-secondary-fixed' : 'text-on-surface-variant hover:bg-surface-variant'}`}>
                          <span className="material-symbols-outlined text-sm">{['style', 'inventory_2', 'settings'][i]}</span>
                          {item}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex-1 bg-surface-container-lowest p-8 overflow-y-auto">
                  <div className="max-w-3xl mx-auto space-y-12">
                    <div className="space-y-4 animate-float">
                      <div className="h-8 w-32 bg-secondary/10 rounded-full" />
                      <div className="h-12 w-full bg-surface-container-highest rounded-xl" />
                      <div className="h-4 w-2/3 bg-surface-container-high rounded-lg" />
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="h-48 bg-surface-container rounded-2xl" />
                      <div className="h-48 bg-surface-container rounded-2xl" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Bento */}
        <section className="py-24 px-4 md:px-10 max-w-[1440px] mx-auto">
          <div className="mb-16">
            <h2 className="font-headline-md text-headline-md text-primary mb-4">Powerful AI Features</h2>
            <p className="text-on-surface-variant text-body-base">Everything you need to go from idea to launch in record time.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 bg-white border border-outline-variant/30 rounded-3xl p-8 flex flex-col justify-between hover:border-secondary/40 transition-colors shadow-sm overflow-hidden relative group">
              <div>
                <div className="w-12 h-12 bg-secondary rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-secondary/20">
                  <span className="material-symbols-outlined text-white">auto_fix_high</span>
                </div>
                <h3 className="font-headline-md text-headline-md mb-4 text-primary">Prompt-to-Website</h3>
                <p className="text-on-surface-variant text-body-base max-w-md">
                  Just type "A portfolio for a photographer based in Berlin with a dark aesthetic" and watch AIGenius build the layout, select the fonts, and generate relevant copy.
                </p>
              </div>
              <div className="mt-8 flex gap-4 overflow-hidden">
                {[0, 1, 2].map((i) => <div key={i} className="flex-shrink-0 w-48 h-32 bg-surface-container rounded-xl" />)}
              </div>
            </div>
            <div className="bg-white border border-outline-variant/30 rounded-3xl p-8 flex flex-col hover:border-secondary/40 transition-colors shadow-sm">
              <div className="w-12 h-12 bg-primary-container rounded-2xl flex items-center justify-center mb-6">
                <span className="material-symbols-outlined text-white">brush</span>
              </div>
              <h3 className="font-headline-md text-headline-md mb-4 text-primary">Smart Styling</h3>
              <p className="text-on-surface-variant text-body-base mb-6">Change colors and typography across your entire site with one click. Our AI ensures perfect accessibility and contrast ratios.</p>
              <div className="mt-auto flex -space-x-2">
                {['bg-secondary', 'bg-tertiary-container', 'bg-on-primary-container', 'bg-surface-variant'].map((c, i) => (
                  <div key={i} className={`w-8 h-8 rounded-full border-2 border-white ${c}`} />
                ))}
              </div>
            </div>
            {[
              { icon: 'speed', title: 'Lighthouse 100', desc: 'Generated sites are optimized for core web vitals and blazing fast performance by default.' },
              { icon: 'travel_explore', title: 'AI SEO Ready', desc: 'Automatic meta-tag generation and semantic HTML structure that search engines love.' },
              { icon: 'cloud_done', title: '1-Click Deploy', desc: 'Publish to our edge network or export clean React/Tailwind code to your own stack.' },
            ].map((f) => (
              <div key={f.title} className="bg-surface-container-low rounded-3xl p-8 hover:bg-surface-container-high transition-all">
                <span className="material-symbols-outlined text-secondary mb-4 block">{f.icon}</span>
                <h4 className="font-headline-md text-headline-md mb-2 text-primary">{f.title}</h4>
                <p className="text-on-surface-variant text-body-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Template Showcase */}
        <section className="py-24 bg-surface-container-lowest">
          <div className="px-4 md:px-10 max-w-[1440px] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div>
                <h2 className="font-headline-md text-headline-md text-primary mb-4">Start with a Blueprint</h2>
                <p className="text-on-surface-variant text-body-base">Choose from dozens of high-conversion templates or build your own.</p>
              </div>
              <button
                onClick={() => navigate('/templates')}
                className="px-6 py-3 border border-outline-variant/60 rounded-xl font-semibold hover:bg-surface-container transition-all flex items-center gap-2"
              >
                View all templates
                <span className="material-symbols-outlined">open_in_new</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {SHOWCASE.map((t) => (
                <div key={t.name} className="group cursor-pointer" onClick={() => navigate('/templates')}>
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-surface-variant mb-4 border border-outline-variant/20 shadow-sm">
                    <img src={t.img} alt={t.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <div className="absolute inset-0 bg-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="flex justify-between items-center">
                    <h4 className="font-body-base font-bold text-primary">{t.name}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-label-caps font-label-caps ${t.tier === 'PRO' ? 'bg-secondary-fixed text-on-secondary-fixed-variant' : 'bg-surface-container-high text-on-surface-variant'}`}>
                      {t.tier}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-24 px-4 md:px-10">
          <div className="max-w-4xl mx-auto rounded-[2.5rem] bg-primary-container p-12 md:p-20 text-center relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-[80px]" />
              <div className="absolute bottom-10 right-10 w-48 h-48 bg-secondary rounded-full blur-[60px]" />
            </div>
            <div className="relative z-10">
              <h2 className="text-[32px] md:text-[48px] font-bold leading-tight tracking-tight text-white mb-8">
                Ready to build the future?
              </h2>
              <p className="text-on-primary-container text-body-base mb-12 max-w-lg mx-auto">
                Join 20,000+ creators building high-performance websites with AIGenius. Start for free, no credit card required.
              </p>
              <button
                onClick={() => navigate('/templates')}
                className="px-10 py-5 bg-white text-primary font-extrabold rounded-2xl shadow-xl hover:scale-[1.03] active:scale-95 transition-all text-body-base"
              >
                Build your site now
              </button>
              <div className="mt-8 flex items-center justify-center gap-6">
                <div className="flex -space-x-2">
                  {['bg-surface-variant', 'bg-secondary-fixed', 'bg-tertiary-fixed'].map((c, i) => (
                    <div key={i} className={`w-10 h-10 rounded-full border-2 border-primary-container ${c}`} />
                  ))}
                </div>
                <span className="text-on-primary-container font-mono-ui text-mono-ui">Trusted by creators worldwide</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <BottomNav />
    </div>
  )
}
