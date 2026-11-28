import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Eye, Target, Compass, Check } from 'lucide-react'
import { useLang } from '../i18n'
import { useSettings } from '../hooks/useSiteData'
import { Section, SectionHead, Kicker, Reveal } from '../components/ui'
import { brandImage } from '../brand'

export default function About() {
  const { t, lang, isAr } = useLang()
  const { settings } = useSettings()
  const Arrow = isAr ? ArrowLeft : ArrowRight

  const L = (field) => {
    const v = lang === 'ar' ? settings?.[field + 'Ar'] : settings?.[field + 'En']
    return (v && String(v).trim()) || ''
  }

  const values = (L('values') || '')
    .split('\n')
    .map((v) => v.trim())
    .filter(Boolean)

  return (
    <div>
      {/* hero */}
      <section className="relative overflow-hidden bg-[#0B5E1E]">
        <div className="pointer-events-none absolute inset-0 opacity-40" style={{ background: 'radial-gradient(circle at 85% 0%, #D4AF37, transparent 55%)' }} />
        <div className="pointer-events-none absolute inset-0 opacity-30" style={{ background: 'radial-gradient(circle at 0% 100%, #6CB33F, transparent 55%)' }} />
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-t from-[#083f14] via-[#0B5E1E]/85 to-[#0B5E1E]/55" />
        </div>
        <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 md:py-28 lg:px-8">
          <Reveal>
            <Kicker>{t('about.kicker')}</Kicker>
            <h1 className="mt-5 max-w-3xl font-display text-4xl leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              {L('aboutTitle') || t('about.title')}
            </h1>
            <span className="mt-6 block h-px w-20 bg-secondary" />
            <p className="mt-6 max-w-2xl text-[15px] leading-relaxed text-white/80 md:text-base">
              {L('aboutBody') || t('footer.about')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* philosophy */}
      <Section className="bg-white">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal>
            <div className="sticky top-6">
              <Kicker>{t('about.philosophy')}</Kicker>
              <h2 className="mt-4 font-display text-3xl leading-tight text-primary md:text-4xl">
                {isAr ? 'طعام يُعتمد عليه' : 'Food you can build a kitchen on'}
              </h2>
              <span className="mt-5 block h-px w-16 bg-secondary/70" />
              <div className="relative mt-8 overflow-hidden rounded-[1.75rem] ring-1 ring-secondary/40 shadow-[0_40px_80px_-55px_rgba(11,94,30,0.9)]">
                <img
                  src={brandImage(settings?.aboutImage)}
                  alt={`${t('brand.name')} — ${t('brand.tagline')}`}
                  className="aspect-[3/2] w-full object-cover"
                />
              </div>
            </div>
          </Reveal>
          <div className="space-y-10">
            <Reveal delay={90}>
              <p className="text-[15px] leading-relaxed text-[#4a5a42] md:text-[17px] md:leading-loose">
                {L('philosophy') || t('footer.about')}
              </p>
            </Reveal>

            <Reveal delay={150}>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { Icon: Eye, title: t('about.vision'), body: L('vision') },
                  { Icon: Target, title: t('about.mission'), body: L('mission') },
                ].map(({ Icon, title, body }) => (
                  <div key={title} className="rounded-2xl border border-primary/10 bg-[#FAF8E6] p-6">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-xl text-primary">{title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#54604a]">{body}</p>
                  </div>
                ))}
              </div>
            </Reveal>

            <Reveal delay={210}>
              <div>
                <div className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-secondary" />
                  <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                    {t('about.values')}
                  </h3>
                </div>
                <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {(values.length
                    ? values
                    : isAr
                      ? ['الجودة أولاً', 'اختيار دقيق', 'الثبات', 'تواصل صادق', 'شراكة طويلة الأمد', 'احترام المائدة']
                      : ['Quality first', 'Careful selection', 'Consistency', 'Honest communication', 'Long-term partnership', 'Respect for the table']
                  ).map((v) => (
                    <li key={v} className="flex items-center gap-2.5 rounded-xl bg-white px-3.5 py-2.5 text-sm text-[#3d4a36] ring-1 ring-primary/10">
                      <Check className="h-4 w-4 shrink-0 text-[#6CB33F]" />
                      {v}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </Section>

      {/* commitments */}
      <Section className="bg-[#FAF8E6]">
        <SectionHead
          kicker={t('brand.name')}
          title={isAr ? 'التزامنا' : 'Our commitments'}
          sub={isAr ? 'ما نتعهد به، وما نسأل عنه قبل أن نعده.' : 'What we stand behind — and what we check before promising it.'}
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <Reveal>
            <div className="h-full rounded-3xl bg-white p-7 ring-1 ring-primary/10">
              <h3 className="font-display text-2xl text-primary">{t('about.quality')}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4a5a42]">{L('quality')}</p>
            </div>
          </Reveal>
          <Reveal delay={90}>
            <div className="h-full rounded-3xl bg-white p-7 ring-1 ring-primary/10">
              <h3 className="font-display text-2xl text-primary">{t('about.customers')}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4a5a42]">{L('customers')}</p>
            </div>
          </Reveal>
        </div>

        <Reveal delay={150}>
          <div className="mt-10 flex flex-col items-start gap-4 rounded-[2rem] bg-[#0B5E1E] p-8 sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <h3 className="font-display text-2xl text-white sm:text-3xl">{t('home.partnerTitle')}</h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/70">{t('home.partnerBody')}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/partnerships"
                className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 text-sm font-bold text-[#14210F] transition hover:bg-[#e3c14a]"
              >
                {t('cta.becomePartner')}
                <Arrow className="h-4 w-4" />
              </Link>
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {t('cta.explore')}
              </Link>
            </div>
          </div>
        </Reveal>
      </Section>
    </div>
  )
}
