import { useMemo, useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X, Leaf } from 'lucide-react'
import { useLang } from '../i18n'
import { useCategories, useProducts } from '../hooks/useSiteData'
import { Reveal, SectionHead } from '../components/ui'
import ProductCard from '../components/ProductCard'
import { CategoryIcon } from '../components/CategoryArt'

export default function Products() {
  const { t, lang } = useLang()
  const { categories } = useCategories()
  const { published, loading } = useProducts()
  const [params, setParams] = useSearchParams()
  const activeCategory = params.get('category') || 'all'
  const [query, setQuery] = useState('')

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return published.filter((p) => {
      const inCat = activeCategory === 'all' || p.categorySlug === activeCategory
      if (!inCat) return false
      if (!q) return true
      const haystack = [p.nameEn, p.nameAr, p.descEn, p.descAr, p.packagingEn, p.packagingAr]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [published, activeCategory, query])

  const categoryName = (slug) => {
    const c = categories.find((x) => x.slug === slug)
    return c ? (lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn : ''
  }

  const setCategory = (slug) => {
    if (slug === 'all') {
      params.delete('category')
    } else {
      params.set('category', slug)
    }
    setParams(params, { replace: true })
  }

  const activeCatObj = categories.find((c) => c.slug === activeCategory)

  return (
    <div className="bg-[#FAF8E6]">
      <div className="border-b border-primary/10 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <SectionHead
            kicker={t('products.kicker')}
            title={activeCatObj ? (lang === 'ar' ? activeCatObj.nameAr : activeCatObj.nameEn) : t('products.title')}
            sub={activeCatObj ? (lang === 'ar' ? activeCatObj.descAr : activeCatObj.descEn) : t('products.sub')}
          />
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        {/* controls */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-primary/50" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('products.search')}
              className="field ps-11 pe-10"
              aria-label={t('products.search')}
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-primary/50 hover:text-primary"
                aria-label={t('products.clear')}
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                activeCategory === 'all'
                  ? 'border-primary bg-primary text-white'
                  : 'border-primary/20 bg-white text-[#3d4a36] hover:border-primary/50'
              }`}
            >
              {t('cta.all')}
            </button>
            {categories.map((c) => (
              <button
                key={c.id || c.slug}
                type="button"
                onClick={() => setCategory(c.slug)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  activeCategory === c.slug
                    ? 'border-primary bg-primary text-white'
                    : 'border-primary/20 bg-white text-[#3d4a36] hover:border-primary/50'
                }`}
              >
                <CategoryIcon slug={c.slug} className="h-4 w-4" />
                {(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#7b8770]">
            {filtered.length} {t('products.count')}
          </p>
          <p className="max-w-2xl text-xs leading-relaxed text-[#7b8770]">{t('products.note')}</p>
        </div>

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl bg-white p-5 ring-1 ring-primary/10">
                <div className="h-4 w-2/3 rounded bg-[#e9eddc]" />
                <div className="mt-3 h-3 w-full rounded bg-[#eff2e6]" />
                <div className="mt-2 h-3 w-1/2 rounded bg-[#eff2e6]" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center gap-4 rounded-3xl border border-dashed border-primary/25 bg-white/60 px-6 py-16 text-center">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-secondary/40 bg-white text-primary">
              <Leaf className="h-6 w-6" strokeWidth={1.6} />
            </span>
            <p className="text-sm font-medium text-[#54604a]">{t('products.noResults')}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('all')
                setQuery('')
              }}
              className="rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              {t('products.clear')}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {filtered.map((p, i) => (
              <Reveal key={p.id || p.slug} delay={Math.min(i, 8) * 50}>
                <ProductCard product={p} categoryName={categoryName(p.categorySlug)} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
