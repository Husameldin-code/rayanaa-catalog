import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Boxes, Truck, Tags, Globe2, Building2, Check } from 'lucide-react'
import { useLang } from '../i18n'
import { useCategories } from '../hooks/useSiteData'
import { Kicker, Reveal, SectionHead } from '../components/ui'
import InquiryForm from '../components/InquiryForm'

const AUDIENCES = [
  'audience.importers',
  'audience.exporters',
  'audience.distributors',
  'audience.wholesalers',
  'audience.supermarkets',
  'audience.retail',
  'audience.restaurants',
  'audience.hotels',
  'audience.foodservice',
]

export default function Partnerships() {
  const { t, lang, isAr } = useLang()
  const { categories } = useCategories()
  const Arrow = isAr ? ArrowLeft : ArrowRight

  const blocks = [
    { Icon: Boxes, title: t('partners.portfolioTitle'), body: t('partners.portfolioBody') },
    { Icon: Truck, title: t('partners.wholesaleTitle'), body: t('partners.wholesaleBody') },
    { Icon: Building2, title: t('partners.distributionTitle'), body: t('partners.distributionBody') },
    { Icon: Tags, title: t('partners.privateLabelTitle'), body: t('partners.privateLabelBody') },
    { Icon: Globe2, title: t('partners.internationalTitle'), body: t('partners.internationalBody') },
  ]

  return (
    <div className="bg-[#FAF8E6]">
      <div className="border-b border-primary/10 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Reveal>
            <Kicker>{t('partners.kicker')}</Kicker>
            <h1 className="mt-4 max-w-3xl font-display text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">
              {t('partners.title')}
            </h1>
            <span className="mt-5 block h-px w-16 bg-secondary/70" />
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#4a5a42] md:text-base">{t('partners.intro')}</p>
          </Reveal>

          <div className="mt-8 flex flex-wrap gap-2">
            {AUDIENCES.map((key, i) => (
              <Reveal key={key} delay={i * 40}>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-[#FAF8E6] px-3.5 py-1.5 text-xs font-medium text-[#3d4a36]">
                  <Check className="h-3.5 w-3.5 text-[#6CB33F]" />
                  {t(key)}
                </span>
              </Reveal>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:px-8">
        <div className="space-y-4">
          {blocks.map(({ Icon, title, body }, i) => (
            <Reveal key={title} delay={i * 60}>
              <div className="flex gap-4 rounded-2xl border border-primary/10 bg-white p-5">
                <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold text-primary">{title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#54604a]">{body}</p>
                </div>
              </div>
            </Reveal>
          ))}

          <Reveal delay={320}>
            <div className="relative overflow-hidden rounded-2xl bg-[#0B5E1E] p-6">
              <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{ background: 'radial-gradient(circle at 85% 0%, #D4AF37, transparent 55%)' }}
              />
              <div className="relative">
                <h2 className="font-display text-xl text-white">{t('partners.portfolioTitle')}</h2>
                <div className="mt-4 flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <span
                      key={c.id || c.slug}
                      className="rounded-full border border-secondary/40 bg-white/5 px-3 py-1 text-xs font-medium text-white/80"
                    >
                      {(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={360}>
            <div className="rounded-2xl bg-[#0B5E1E] p-6">
              <h2 className="font-display text-xl text-white">{isAr ? 'تفضّل الاتصال المباشر؟' : 'Prefer to talk directly?'}</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/70">
                {isAr
                  ? 'يمكنك إرسال تفاصيل نشاطك عبر نموذج الاستفسار، أو التواصل معنا من صفحة الاتصال.'
                  : 'Send your business details through the inquiry form, or reach the team through the contact page.'}
              </p>
              <Link
                to="/contact"
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-sm font-bold text-[#14210F] transition hover:bg-[#e3c14a]"
              >
                {t('cta.contactUs')}
                <Arrow className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        </div>

        <div>
          <div className="lg:sticky lg:top-6">
            <SectionHead title={t('partners.formTitle')} sub={t('partners.formSub')} />
            <div className="mt-6">
              <InquiryForm variant="partnership" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
