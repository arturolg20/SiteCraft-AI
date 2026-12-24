export default function Footer({ withSidebarOffset = false }) {
  return (
    <footer
      className={`w-full py-12 px-4 md:px-10 bg-surface-container-lowest border-t border-outline-variant mt-20 ${
        withSidebarOffset ? 'lg:ml-[280px] lg:w-[calc(100%-280px)]' : ''
      }`}
    >
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2">
            <span
              className="material-symbols-outlined text-secondary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              bolt
            </span>
            <span className="font-headline-md text-primary font-bold">AIGenius</span>
          </div>
          <p className="text-on-surface-variant text-body-sm">© 2024 AIGenius SaaS. All rights reserved.</p>
        </div>
        <div className="flex flex-wrap justify-center gap-6">
          {['Privacy Policy', 'Terms of Service', 'Help Center', 'API Status'].map((link) => (
            <a key={link} href="#" className="text-on-surface-variant hover:text-primary transition-colors text-body-sm">
              {link}
            </a>
          ))}
        </div>
        <div className="flex gap-4">
          <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant opacity-80 hover:opacity-100 cursor-pointer">
            <span className="material-symbols-outlined">language</span>
          </div>
          <div className="w-10 h-10 rounded-lg bg-surface-container-high flex items-center justify-center text-on-surface-variant opacity-80 hover:opacity-100 cursor-pointer">
            <span className="material-symbols-outlined">help</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
