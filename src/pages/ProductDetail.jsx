import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Download, Package, Ruler, Snowflake, Leaf, Info, ChevronRight } from 'lucide-react'
import { useLang } from '../i18n'
import { useCategories, useProducts } from '../hooks/useSiteData'
import { Img, Reveal, Section } from '../components/ui'
import ProductCard from '../components/ProductCard'
import { download } from '../lib/download'

export default function ProductDetail() {
  const { slug } = useParams()
  const { t, lang, isAr } = useLang()
  const { published } = useProducts()
  const { categories } = useCategories()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [slug])

  const product = published.find((p) => p.slug === slug)
  const category = categories.find((c) => c.slug === product?.categorySlug)
  const Arrow = isAr ? ArrowLeft : ArrowRight
  const Chevron = isAr ? ArrowLeft : ChevronRight

  if (!product) {
    return (
      <Section className="bg-[#FAF8E6]">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-10 text-center ring-1 ring-primary/10">
          <h1 className="font-display text-2xl text-primary">{t('detail.notFound')}</h1>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white"
          >
            {t('cta.back')}
          </Link>
        </div>
      </Section>
    )
  }

  const name = (lang === 'ar' ? product.nameAr : product.nameEn) || product.nameEn || product.slug
  const desc = (lang === 'ar' ? product.descAr : product.descEn) || product.descEn || ''
  const categoryName = category ? (lang === 'ar' ? category.nameAr : category.nameEn) || category.nameEn : ''

  const details = [
    { Icon: Package, label: t('detail.packaging'), value: (lang === 'ar' ? product.packagingAr : product.packagingEn) || product.packagingEn },
    { Icon: Ruler, label: t('detail.sizes'), value: (lang === 'ar' ? product.sizesAr : product.sizesEn) || product.sizesEn },
    { Icon: Snowflake, label: t('detail.storage'), value: (lang === 'ar' ? product.storageAr : product.storageEn) || product.storageEn },
    { Icon: Leaf, label: t('detail.ingredients'), value: (lang === 'ar' ? product.ingredientsAr : product.ingredientsEn) || product.ingredientsEn },
    { Icon: Info, label: t('detail.nutrition'), value: (lang === 'ar' ? product.nutritionAr : product.nutritionEn) || product.nutritionEn },
  ].filter((d) => d.value && String(d.value).trim())

  const related = published.filter((p) => p.slug !== product.slug && p.categorySlug === product.categorySlug).slice(0, 4)
  const fallbackRelated = published.filter((p) => p.slug !== product.slug).slice(0, 4)
  const relatedList = related.length ? related : fallbackRelated

  return (
    <div className="bg-[#FAF8E6]">
      <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#7b8770]">
          <Link to="/" className="transition hover:text-primary">
            {t('nav.home')}
          </Link>
          <Chevron className="h-3.5 w-3.5" />
          <Link to="/products" className="transition hover:text-primary">
            {t('nav.products')}
          </Link>
          {categoryName ? (
            <>
              <Chevron className="h-3.5 w-3.5" />
              <Link to={`/products?category=${product.categorySlug}`} className="transition hover:text-primary">
                {categoryName}
              </Link>
            </>
          ) : null}
          <Chevron className="h-3.5 w-3.5" />
          <span className="text-primary">{name}</span>
        </nav>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
          <Reveal>
            <div className="lg:sticky lg:top-6">
              {product.image ? (
                <div className="overflow-hidden rounded-[2rem] bg-white ring-1 ring-primary/10 shadow-[0_40px_90px_-60px_rgba(11,94,30,0.9)]">
                  <Img src={product.image} alt={name} label={name} className="aspect-[4/3] w-full" eager />
                </div>
              ) : (
                <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#0B5E1E] via-[#0a4d19] to-[#083f14] px-6 py-14 text-center ring-1 ring-secondary/40 shadow-[0_40px_90px_-60px_rgba(11,94,30,0.9)]">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{ background: 'radial-gradient(circle at 80% 0%, #D4AF37, transparent 55%)' }}
                  />
                  <div className="relative">
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-secondary/50 bg-white/5">
                      <Leaf className="h-6 w-6 text-secondary" strokeWidth={1.6} />
                    </span>
                    {categoryName ? (
                      <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.28em] text-secondary">{categoryName}</p>
                    ) : null}
                    <p className="mt-3 font-display text-[1.6rem] leading-snug text-white">{name}</p>
                    <span className="mx-auto mt-5 block h-px w-14 bg-secondary/70" />
                    <p className="mt-4 text-[10px] uppercase tracking-[0.26em] text-white/60">{t('brand.tagline')}</p>
                  </div>
                </div>
              )}
              {product.specSheet ? (
                <button
                  type="button"
                  onClick={() => download.saveFile(product.specSheet, `${product.slug}-specification.pdf`)}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-5 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                >
                  <Download className="h-4 w-4" />
                  {t('detail.specOpen')}
                </button>
              ) : null}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <div>
              {categoryName ? (
                <Link
                  to={`/products?category=${product.categorySlug}`}
                  className="inline-flex rounded-full bg-secondary/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8a6d12]"
                >
                  {categoryName}
                </Link>
              ) : null}
              <h1 className="mt-4 font-display text-3xl leading-tight text-primary sm:text-4xl lg:text-[2.9rem]">{name}</h1>
              <span className="mt-5 block h-px w-16 bg-secondary/70" />
              {desc ? <p className="mt-5 text-[15px] leading-relaxed text-[#4a5a42] md:text-base">{desc}</p> : null}

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/partnerships"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0a4d19]"
                >
                  {t('cta.requestInfo')}
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-primary/25 bg-white px-6 py-3.5 text-sm font-semibold text-primary transition hover:border-primary"
                >
                  {t('cta.contactUs')}
                </Link>
              </div>

              {details.length ? (
                <div className="mt-10 space-y-3">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7b8770]">{t('detail.overview')}</h2>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {details.map(({ Icon, label, value }) => (
                      <div key={label} className="rounded-2xl border border-primary/10 bg-white p-4">
                        <dt className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#7b8770]">
                          <Icon className="h-3.5 w-3.5 text-secondary" />
                          {label}
                        </dt>
                        <dd className="mt-2 text-sm leading-relaxed text-[#3d4a36]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : (
                <div className="mt-10 rounded-2xl border border-dashed border-primary/25 bg-white/70 p-5 text-sm text-[#54604a]">
                  {t('detail.onRequest')}
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>

      {relatedList.length ? (
        <Section className="bg-white">
          <h2 className="font-display text-2xl text-primary md:text-3xl">{t('detail.related')}</h2>
          <span className="mt-4 block h-px w-16 bg-secondary/70" />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {relatedList.map((p, i) => {
              const relCat = categories.find((c) => c.slug === p.categorySlug)
              return (
                <Reveal key={p.id || p.slug} delay={i * 60}>
                  <ProductCard
                    product={p}
                    categoryName={relCat ? (lang === 'ar' ? relCat.nameAr : relCat.nameEn) || relCat.nameEn : ''}
                  />
                </Reveal>
              )
            })}
          </div>
        </Section>
      ) : null}
    </div>
  )
}
