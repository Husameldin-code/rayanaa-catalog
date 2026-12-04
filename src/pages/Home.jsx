import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  Sprout,
  LayoutGrid,
  Scale,
  HeartHandshake,
  Handshake,
  Globe2,
  Mail,
  Phone,
  MessageCircle,
  Sparkles,
} from 'lucide-react'
import { useLang } from '../i18n'
import { useCategories, useProducts, useSettings } from '../hooks/useSiteData'
import { Section, SectionHead, Kicker, Reveal, Img } from '../components/ui'
import { CategoryIcon } from '../components/CategoryArt'
import ProductCard from '../components/ProductCard'
import { brandImage } from '../brand'

const WHY_ICONS = [ShieldCheck, Sprout, LayoutGrid, Scale, HeartHandshake, Handshake]
const PILLAR_ICONS = [ShieldCheck, Sprout, Globe2, Handshake]

export default function Home() {
  const { t, lang, isAr } = useLang()
  const { settings } = useSettings()
  const { categories } = useCategories()
  const { published } = useProducts()

  const L = (field) => {
    const v = lang === 'ar' ? settings?.[field + 'Ar'] : settings?.[field + 'En']
    return (v && String(v).trim()) || ''
  }

  const heroTitle = L('heroTitle') || (isAr ? 'الخير في كل اختيار.' : 'Goodness in Every Choice.')
  const heroSub =
    L('heroSub') ||
    (isAr
      ? 'اكتشف طيّب المنتجات الغذائية عالية الجودة.'
      : 'Discover the goodness of quality food products, carefully selected to bring flavor, freshness and convenience to every table.')
  const Arrow = isAr ? ArrowLeft : ArrowRight

  const featured = (published.filter((p) => p.featured).length
    ? published.filter((p) => p.featured)
    : published
  ).slice(0, 4)

  const categoryName = (slug) => {
    const c = categories.find((x) => x.slug === slug)
    return c ? (lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn : ''
  }

  const heroImg = brandImage(settings?.heroImage)

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#FAF8E6]">
        <div className="pointer-events-none absolute inset-0 grain opacity-70" />
        <div
          className="pointer-events-none absolute -end-32 -top-32 h-[26rem] w-[26rem] rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle,#6CB33F55,transparent 70%)' }}
        />
        <div className="pointer-events-none absolute -start-24 bottom-0 h-[22rem] w-[22rem] rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle,#D4AF3755,transparent 70%)' }}
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 pb-14 pt-12 sm:px-6 md:pt-16 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border border-secondary/50 bg-white/60 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="h-3.5 w-3.5 text-secondary" />
                {t('home.kicker')}
              </span>
            </Reveal>
            <Reveal delay={90}>
              <h1 className="mt-6 font-display text-[2.6rem] leading-[1.06] text-primary sm:text-6xl lg:text-[4.2rem]">
                {heroTitle}
              </h1>
            </Reveal>
            <Reveal delay={170}>
              <p className="mx-auto mt-6 max-w-2xl text-[15px] leading-relaxed text-[#4a5a42] md:text-base">{heroSub}</p>
            </Reveal>
            <Reveal delay={250}>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Link
                  to="/products"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white shadow-[0_20px_44px_-24px_rgba(11,94,30,1)] transition hover:bg-[#0a4d19] sm:w-auto"
                >
                  {t('cta.explore')}
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  to="/partnerships"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-primary/30 bg-white/70 px-7 py-3.5 text-sm font-semibold text-primary backdrop-blur transition hover:border-primary hover:bg-white sm:w-auto"
                >
                  {t('cta.partner')}
                </Link>
              </div>
            </Reveal>
            <Reveal delay={330}>
              <div className="mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-primary/10 pt-6 text-xs font-medium text-[#4a5a42]">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
                  {categories.length} {t('footer.categories')}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6CB33F]" />
                  {published.length} {t('products.count')}
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#6CB33F]" />
                  {t('nav.partners')}
                </span>
              </div>
            </Reveal>
          </div>

          <Reveal delay={140}>
            <div className="mx-auto mt-12 max-w-6xl">
              <div className="overflow-hidden rounded-[1.75rem] ring-1 ring-secondary/40 shadow-[0_50px_100px_-60px_rgba(11,94,30,0.9)] md:rounded-[2rem]">
                <Img
                  src={heroImg}
                  alt={`${t('brand.name')} — ${t('brand.tagline')}`}
                  className="aspect-[3/2] w-full bg-[#0B5E1E]"
                  eager
                />
              </div>
            </div>
          </Reveal>
        </div>

        {/* category ticker */}
        <div className="relative border-y border-primary/10 bg-[#0B5E1E]">
          <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-center gap-x-6 gap-y-2 px-4 py-3.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF8E6]/80 sm:px-6 lg:px-8">
            {categories.map((c, i) => (
              <span key={c.id || c.slug} className="flex items-center gap-6">
                {(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn}
                {i < categories.length - 1 ? <span className="text-secondary">•</span> : null}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── BRAND INTRO ──────────────────────────────────────── */}
      <Section className="bg-white">
        <div className="grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal>
            <Kicker>{t('brand.name')}</Kicker>
            <h2 className="mt-4 font-display text-3xl leading-tight text-primary md:text-4xl lg:text-[2.7rem]">
              {L('introTitle') || t('home.introTitle')}
            </h2>
            <span className="mt-5 block h-px w-16 bg-secondary/70" />
            <p className="mt-5 text-[15px] leading-relaxed text-[#4a5a42] md:text-base">
              {L('introBody') ||
                (isAr
                  ? 'ريانا علامة غذائية متنوعة تقدّم منتجات عالية الجودة في تسعة أقسام.'
                  : 'Rayanaa is a diversified food brand offering quality products across nine food categories, each selected to be simple to use and consistent in quality.')}
            </p>
            <Link
              to="/about"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary underline decoration-secondary decoration-2 underline-offset-8 transition hover:text-[#0a4d19]"
            >
              {t('nav.about')}
              <Arrow className="h-4 w-4" />
            </Link>
          </Reveal>

          <Reveal delay={120}>
            <div className="grid gap-3 sm:grid-cols-2">
              {PILLAR_ICONS.map((Icon, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-primary/10 bg-[#FAF8E6] p-5 transition hover:border-secondary/60 hover:bg-[#f7f4dd]"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-secondary/40 bg-white text-primary">
                    <Icon className="h-5 w-5" strokeWidth={1.7} />
                  </span>
                  <h3 className="mt-4 font-display text-lg text-primary">{t(`pillar.${i + 1}.title`)}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#54604a]">{t(`pillar.${i + 1}.body`)}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ── CATEGORIES ───────────────────────────────────────── */}
      <Section className="bg-[#FAF8E6]">
        <SectionHead kicker={t('products.kicker')} title={t('home.categoriesTitle')} sub={t('home.categoriesSub')} />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c, i) => (
            <Reveal key={c.id || c.slug} delay={i * 60}>
              <Link
                to={`/products?category=${c.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-primary/10 transition duration-300 hover:-translate-y-1 hover:ring-primary/25 hover:shadow-[0_28px_60px_-40px_rgba(11,94,30,0.8)]"
              >
                {c.image ? (
                  <Img
                    src={c.image}
                    alt={(lang === 'ar' ? c.nameAr : c.nameEn) || ''}
                    className="h-44 w-full sm:h-48"
                    imgClassName="group-hover:scale-[1.06]"
                  />
                ) : (
                  <div className="relative flex h-44 items-center justify-between overflow-hidden bg-gradient-to-br from-[#0B5E1E] via-[#0a4d19] to-[#083f14] px-7 sm:h-48">
                    <div
                      className="pointer-events-none absolute inset-0 opacity-40"
                      style={{ background: 'radial-gradient(circle at 88% 10%, #D4AF37, transparent 58%)' }}
                    />
                    <span className="relative inline-flex h-24 w-24 items-center justify-center rounded-3xl border border-secondary/60 bg-white/10 text-secondary shadow-lg">
                      <CategoryIcon slug={c.slug} className="h-16 w-16" />
                    </span>
                    <span className="relative font-display text-3xl text-white/20">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                )}

                <div className="flex flex-1 flex-col gap-2 p-5">
                  <h3 className="font-display text-xl text-primary">{(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn}</h3>
                  <p className="text-sm leading-relaxed text-[#54604a]">{(lang === 'ar' ? c.descAr : c.descEn) || c.descEn}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-sm font-semibold text-primary">
                    {t('cta.viewProducts')}
                    <Arrow className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── WHY RAYANAA ──────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-[#0B5E1E] px-4 py-16 sm:px-6 md:py-24 lg:px-8">
        <div className="pointer-events-none absolute inset-0 opacity-[0.12]">
          <div className="h-full w-full" style={{ background: 'radial-gradient(circle at 80% 0%, #D4AF37 0%, transparent 45%)' }} />
        </div>
        <div className="relative mx-auto w-full max-w-7xl">
          <SectionHead kicker={t('home.whyTitle')} title={t('home.whyTitle')} sub={t('home.whySub')} tone="dark" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_ICONS.map((Icon, i) => (
              <Reveal key={i} delay={i * 60}>
                <div className="flex h-full gap-4 rounded-2xl border border-white/20 bg-white/[0.06] p-5 backdrop-blur-sm transition hover:border-secondary/40 hover:bg-white/[0.09]">
                  <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/20 text-secondary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">{t(`why.${i + 1}.title`)}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-white/70">{t(`why.${i + 1}.body`)}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED ─────────────────────────────────────────── */}
      <Section className="bg-white">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHead kicker={t('products.kicker')} title={t('home.featuredTitle')} sub={t('home.featuredSub')} />
          <Link
            to="/products"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
          >
            {t('cta.viewAll')}
            <Arrow className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {featured.map((p, i) => (
            <Reveal key={p.id || p.slug} delay={i * 70}>
              <ProductCard product={p} categoryName={categoryName(p.categorySlug)} />
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ── PARTNERSHIP BAND ─────────────────────────────────── */}
      <Section className="bg-[#FAF8E6]">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0B5E1E] px-6 py-12 sm:px-10 md:px-14 md:py-16">
            <div
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{ background: 'radial-gradient(circle at 15% 20%, #6CB33F55, transparent 55%)' }}
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
              <div>
                <Kicker>{t('home.partnerKicker')}</Kicker>
                <h2 className="mt-4 font-display text-3xl leading-tight text-white md:text-4xl lg:text-[2.7rem]">
                  {t('home.partnerTitle')}
                </h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/75">{t('home.partnerBody')}</p>
              </div>
              <div className="flex flex-col gap-3 lg:items-end">
                <Link
                  to="/partnerships"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-7 py-3.5 text-sm font-bold text-[#14210F] transition hover:bg-[#e3c14a]"
                >
                  {t('cta.becomePartner')}
                  <Arrow className="h-4 w-4" />
                </Link>
                <p className="text-xs text-white/60">
                  {isAr ? 'استفسارات الجملة والتوزيع والعمل الدولي' : 'Wholesale · Distribution · International'}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ── CONTACT STRIP ────────────────────────────────────── */}
      <Section className="bg-white">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <div>
            <SectionHead kicker={t('contact.kicker')} title={t('home.contactTitle')} sub={t('home.contactBody')} />
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a4d19]"
              >
                {t('cta.contactUs')}
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                to="/partnerships"
                className="inline-flex items-center gap-2 rounded-full border border-primary/25 px-6 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
              >
                {t('partners.formTitle')}
              </Link>
            </div>
          </div>
          <div className="space-y-3">
            {settings?.contactEmail ? (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-[#FAF8E6] p-4 transition hover:border-primary/30"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Mail className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#7b8770]">
                    {t('contact.email')}
                  </span>
                  <span className="block truncate text-sm font-medium text-primary" dir="ltr">
                    {settings.contactEmail}
                  </span>
                </span>
              </a>
            ) : null}
            {settings?.contactPhone ? (
              <a
                href={`tel:${settings.contactPhone}`}
                className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-[#FAF8E6] p-4 transition hover:border-primary/30"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Phone className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#7b8770]">
                    {t('contact.phone')}
                  </span>
                  <span className="block truncate text-sm font-medium text-primary" dir="ltr">
                    {settings.contactPhone}
                  </span>
                </span>
              </a>
            ) : null}
            {settings?.contactWhatsapp ? (
              <div className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-[#FAF8E6] p-4">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#7b8770]">
                    {t('contact.whatsapp')}
                  </span>
                  <span className="block truncate text-sm font-medium text-primary" dir="ltr">
                    {settings.contactWhatsapp}
                  </span>
                </span>
              </div>
            ) : null}
            {!settings?.contactEmail && !settings?.contactPhone && !settings?.contactWhatsapp ? (
              <div className="rounded-2xl border border-dashed border-primary/25 bg-[#FAF8E6] p-5 text-sm text-[#54604a]">
                {t('contact.notListed')}
              </div>
            ) : null}
          </div>
        </div>
      </Section>
    </div>
  )
}
