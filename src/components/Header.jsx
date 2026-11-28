import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X, Globe } from 'lucide-react'
import { useLang } from '../i18n'
import { useSettings } from '../hooks/useSiteData'

const NAV = [
  { to: '/', key: 'nav.home' },
  { to: '/about', key: 'nav.about' },
  { to: '/products', key: 'nav.products' },
  { to: '/partnerships', key: 'nav.partners' },
  { to: '/contact', key: 'nav.contact' },
]

function LangToggle({ className = '' }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`inline-flex items-center gap-1 rounded-full border border-primary/20 bg-white/70 p-1 ${className}`}>
      <Globe className="mx-1 h-3.5 w-3.5 text-primary/60" />
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          lang === 'en' ? 'bg-primary text-white' : 'text-primary/70 hover:text-primary'
        }`}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang('ar')}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          lang === 'ar' ? 'bg-primary text-white' : 'text-primary/70 hover:text-primary'
        }`}
        aria-pressed={lang === 'ar'}
      >
        ع
      </button>
    </div>
  )
}

export default function Header() {
  const { t } = useLang()
  const { settings } = useSettings()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const logo = settings?.logo

  return (
    <>
      <header className="relative z-30 shrink-0 border-b border-primary/10 bg-[#FAF8E6]/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <a href="#/" className="flex items-center gap-3" aria-label="Rayanaa — home">
            {logo ? (
              <img src={logo} alt="Rayanaa" className="h-10 w-auto object-contain md:h-12" />
            ) : (
              <span className="font-display text-2xl text-primary">Rayanaa</span>
            )}
          </a>

          <nav className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `group relative rounded-full px-4 py-2 text-sm font-medium transition ${
                    isActive ? 'text-primary' : 'text-[#3d4a36] hover:text-primary'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{t(item.key)}</span>
                    <span
                      className={`absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-secondary transition-all ${
                        isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangToggle className="hidden sm:inline-flex" />
            <a
              href="#/contact"
              className="hidden rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a4d19] sm:inline-flex"
            >
              {t('cta.contactUs')}
            </a>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-primary/20 text-primary lg:hidden"
              aria-label={t('nav.menu')}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {open
        ? createPortal(
            <div className="fixed inset-0 z-50 flex" style={{ height: 'var(--visual-height, 100dvh)' }}>
              <button
                type="button"
                aria-label={t('nav.close')}
                onClick={() => setOpen(false)}
                className="absolute inset-0 cursor-default bg-[#14210F]/45 backdrop-blur-sm"
              />
              <div className="fade-in relative ms-auto flex h-full w-[min(88%,22rem)] flex-col bg-[#FAF8E6] pt-[env(safe-area-inset-top,0px)] shadow-2xl">
                <div className="flex items-center justify-between border-b border-primary/10 px-5 py-4">
                  {logo ? (
                    <img src={logo} alt="Rayanaa" className="h-9 w-auto object-contain" />
                  ) : (
                    <span className="font-display text-xl text-primary">Rayanaa</span>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 text-primary"
                    aria-label={t('nav.close')}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                  {NAV.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.to === '/'}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `rounded-2xl px-4 py-3.5 text-base font-medium transition ${
                          isActive ? 'bg-primary text-white' : 'text-[#2c3a26] hover:bg-primary/10'
                        }`
                      }
                    >
                      {t(item.key)}
                    </NavLink>
                  ))}
                </nav>

                <div className="space-y-3 border-t border-primary/10 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))]">
                  <LangToggle />
                  <a
                    href="#/contact"
                    onClick={() => setOpen(false)}
                    className="flex w-full items-center justify-center rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white"
                  >
                    {t('cta.contactUs')}
                  </a>
                </div>
              </div>
            </div>,
            document.getElementById('app-shell') || document.body,
          )
        : null}
    </>
  )
}
