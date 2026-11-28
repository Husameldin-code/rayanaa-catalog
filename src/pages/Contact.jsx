import { Mail, Phone, MapPin, MessageCircle, Instagram, Facebook, Linkedin } from 'lucide-react'
import { useLang } from '../i18n'
import { useSettings } from '../hooks/useSiteData'
import { Kicker, Reveal } from '../components/ui'
import InquiryForm from '../components/InquiryForm'

export default function Contact() {
  const { t, lang, isAr } = useLang()
  const { settings } = useSettings()

  const address = lang === 'ar' ? settings?.addressAr : settings?.addressEn
  const socials = [
    { url: settings?.socialInstagram, Icon: Instagram, name: 'Instagram' },
    { url: settings?.socialFacebook, Icon: Facebook, name: 'Facebook' },
    { url: settings?.socialLinkedin, Icon: Linkedin, name: 'LinkedIn' },
  ].filter((s) => s.url)

  const cards = [
    settings?.contactEmail && {
      Icon: Mail,
      label: t('contact.email'),
      value: settings.contactEmail,
      href: `mailto:${settings.contactEmail}`,
      ltr: true,
    },
    settings?.contactPhone && {
      Icon: Phone,
      label: t('contact.phone'),
      value: settings.contactPhone,
      href: `tel:${settings.contactPhone}`,
      ltr: true,
    },
    settings?.contactWhatsapp && {
      Icon: MessageCircle,
      label: t('contact.whatsapp'),
      value: settings.contactWhatsapp,
      ltr: true,
    },
    address && { Icon: MapPin, label: t('contact.address'), value: address },
  ].filter(Boolean)

  const mapQuery = (settings?.mapQuery || address || '').trim()

  return (
    <div className="bg-[#FAF8E6]">
      <div className="border-b border-primary/10 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <Reveal>
            <Kicker>{t('contact.kicker')}</Kicker>
            <h1 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-primary sm:text-4xl lg:text-5xl">
              {t('contact.title')}
            </h1>
            <span className="mt-5 block h-px w-16 bg-secondary/70" />
            <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-[#4a5a42] md:text-base">{t('contact.sub')}</p>
          </Reveal>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-10 sm:px-6 md:py-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:px-8">
        <div className="space-y-3">
          {cards.length ? (
            cards.map(({ Icon, label, value, href, ltr }) => {
              const inner = (
                <>
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-[#7b8770]">{label}</span>
                    <span className="block break-words text-sm font-medium text-primary" dir={ltr ? 'ltr' : undefined}>
                      {value}
                    </span>
                  </span>
                </>
              )
              return href ? (
                <a
                  key={label}
                  href={href}
                  className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-white p-4 transition hover:border-primary/30"
                >
                  {inner}
                </a>
              ) : (
                <div key={label} className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-white p-4">
                  {inner}
                </div>
              )
            })
          ) : (
            <div className="rounded-2xl border border-dashed border-primary/25 bg-white/70 p-5 text-sm leading-relaxed text-[#54604a]">
              {t('contact.notListed')}
            </div>
          )}

          {socials.length ? (
            <div className="rounded-2xl border border-primary/10 bg-white p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7b8770]">{t('contact.social')}</p>
              <div className="mt-3 flex gap-2">
                {socials.map(({ url, Icon, name }) => (
                  <a
                    key={name}
                    href={url}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={name}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-primary/20 text-primary transition hover:bg-primary hover:text-white"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>
          ) : null}

          {mapQuery ? (
            <div className="overflow-hidden rounded-2xl border border-primary/10 bg-white">
              <div className="flex items-center gap-2 border-b border-primary/10 px-4 py-3">
                <MapPin className="h-4 w-4 text-secondary" />
                <span className="text-xs font-semibold uppercase tracking-wider text-[#7b8770]">{t('contact.map')}</span>
              </div>
              <iframe
                title={t('contact.map')}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=14&output=embed`}
                loading="lazy"
                className="h-56 w-full border-0"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          ) : null}

          <div className="rounded-2xl bg-[#0B5E1E] p-6">
            <h2 className="font-display text-xl text-white">{isAr ? 'استفسار تجاري؟' : 'A business inquiry?'}</h2>
            <p className="mt-2 text-sm leading-relaxed text-white/70">
              {isAr
                ? 'لطلبات الجملة والتوزيع والعلامة الخاصة والعمل الدولي استخدم نموذج الشراكات.'
                : 'For wholesale, distribution, private label and international requests use the partnership form.'}
            </p>
            <a
              href="#/partnerships"
              className="mt-4 inline-flex rounded-full bg-secondary px-5 py-2.5 text-sm font-bold text-[#14210F] transition hover:bg-[#e3c14a]"
            >
              {t('partners.formTitle')}
            </a>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl text-primary md:text-3xl">{t('contact.formTitle')}</h2>
          <span className="mt-4 block h-px w-16 bg-secondary/70" />
          <div className="mt-6">
            <InquiryForm variant="contact" />
          </div>
        </div>
      </div>
    </div>
  )
}
