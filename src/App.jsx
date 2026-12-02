import { useEffect, useRef } from 'react'
import { HashRouter, Routes, Route, useLocation } from 'react-router-dom'
import { LangProvider, useLang } from './i18n'
import { useSettings } from './hooks/useSiteData'
import Header from './components/Header'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Partnerships from './pages/Partnerships'
import Contact from './pages/Contact'
import Legal from './pages/Legal'
import NotFound from './pages/NotFound'
import Admin from './pages/Admin'

function ScrollReset({ scrollRef }) {
  const { pathname } = useLocation()
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }, [pathname, scrollRef])
  return null
}

function Seo() {
  const { pathname } = useLocation()
  const { lang, t } = useLang()
  const { settings } = useSettings()

  useEffect(() => {
    const L = (field) =>
      ((lang === 'ar' ? settings?.[field + 'Ar'] : settings?.[field + 'En']) || '').trim()

    const brand = 'Rayanaa'
    const section = {
      '/': '',
      '/about': t('nav.about'),
      '/products': t('nav.products'),
      '/partnerships': t('nav.partners'),
      '/contact': t('nav.contact'),
      '/privacy': t('footer.privacy'),
      '/terms': t('footer.terms'),
    }[pathname]

    const base = L('seoTitle') || `${brand} — ${t('brand.tagline')}`
    document.title = pathname === '/' ? base : `${section || brand} · ${brand}`

    const desc = L('seoDesc') || t('footer.about')
    let tag = document.querySelector('meta[name="description"]')
    if (!tag) {
      tag = document.createElement('meta')
      tag.setAttribute('name', 'description')
      document.head.appendChild(tag)
    }
    tag.setAttribute('content', desc)
  }, [pathname, lang, settings, t])

  return null
}

function Shell() {
  const scrollRef = useRef(null)
  return (
    <div className="flex h-full flex-col overflow-hidden bg-[#FAF8E6]">
      <Header />
      <main ref={scrollRef} className="relative flex-1 overflow-y-auto">
        <ScrollReset scrollRef={scrollRef} />
        <Seo />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:slug" element={<ProductDetail />} />
          <Route path="/partnerships" element={<Partnerships />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Legal kind="privacy" />} />
          <Route path="/terms" element={<Legal kind="terms" />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <Footer />
      </main>
    </div>
  )
}

export default function App() {
  return (
    <LangProvider>
      <HashRouter>
        <Shell />
      </HashRouter>
    </LangProvider>
  )
}
