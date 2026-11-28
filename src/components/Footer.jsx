import { Link } from 'react-router-dom'
import { Mail, Phone, MapPin, Instagram, Facebook, Linkedin, MessageCircle } from 'lucide-react'
import { useLang } from '../i18n'
import { useCategories, useSettings } from '../hooks/useSiteData'

export default function Footer() {
  const { t, lang } = useLang()
  const { settings } = useSettings()
  const { categories } = useCategories()

  const label = (field) => (lang === 'ar' ? settings?.[field + 'Ar'] : settings?.[field + 'En']) || ''
  const year = new Date().getFullYear()

  const socials = [
    { url: settings?.socialInstagram, Icon: Instagram, name: 'Instagram' },
    { url: settings?.socialFacebook, Icon: Facebook, name: 'Facebook' },
    { url: settings?.socialLinkedin, Icon: Linkedin, name: 'LinkedIn' },
  ].filter((s) => s.url)

  const contactItems = [
    settings?.contactEmail
      ? { Icon: Mail, value: settings.contactEmail, href: `mailto:${settings.contactEmail}` }
      : null,
    settings?.contactPhone ? { Icon: Phone, value: settings.contactPhone, href: `tel:${settings.contactPhone}` } : null,
    settings?.contactWhatsapp ? { Icon: MessageCircle, value: settings.contactWhatsapp } : null,
    label('address') ? { Icon: MapPin, value: label('address') } : null,
  ].filter(Boolean)

  return (
    <footer className="mt-auto bg-[#0B5E1E] text-white/80">
      <div className="h-[3px] w-full bg-gradient-to-r from-transparent via-secondary to-transparent" />
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <div className="inline-flex items-center rounded-2xl bg-[#FAF8E6] px-4 py-2">
            {settings?.logo ? (
              <img src={settings.logo} alt="Rayanaa" className="h-9 w-auto object-contain" />
            ) : (
              <span className="font-display text-xl text-primary">Rayanaa</span>
            )}
          </div>
          <p className="text-sm font-medium text-secondary">{t('brand.tagline')}</p>
          <p className="max-w-sm text-sm leading-relaxed text-white/70">{t('footer.about')}</p>
          {socials.length ? (
            <div className="flex items-center gap-2 pt-1">
              {socials.map(({ url, Icon, name }) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noreferrer noopener"
                  aria-label={name}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 transition hover:border-secondary hover:text-secondary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-secondary">{t('footer.quick')}</h3>
          <ul className="space-y-2.5 text-sm">
            {[
              { to: '/', label: t('nav.home') },
              { to: '/about', label: t('nav.about') },
              { to: '/products', label: t('nav.products') },
              { to: '/partnerships', label: t('nav.partners') },
              { to: '/contact', label: t('nav.contact') },
            ].map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-white/70 transition hover:text-white">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-secondary">
            {t('footer.categories')}
          </h3>
          <ul className="space-y-2.5 text-sm">
            {categories.slice(0, 7).map((c) => (
              <li key={c.id || c.slug}>
                <Link
                  to={`/products?category=${c.slug}`}
                  className="text-white/70 transition hover:text-white"
                >
                  {(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn || c.slug}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-secondary">{t('footer.contact')}</h3>
          {contactItems.length ? (
            <ul className="space-y-3 text-sm">
              {contactItems.map((item, i) => (
                <li key={i} className="flex items-start gap-2.5 text-white/70">
                  <item.Icon className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
                  {item.href ? (
                    <a href={item.href} className="transition hover:text-white" dir="ltr">
                      {item.value}
                    </a>
                  ) : (
                    <span dir={item.Icon === MapPin ? undefined : 'ltr'}>{item.value}</span>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-white/60">{t('contact.notListed')}</p>
          )}
          <Link
            to="/contact"
            className="mt-5 inline-flex rounded-full border border-secondary/70 px-4 py-2 text-xs font-semibold text-secondary transition hover:bg-secondary hover:text-[#14210F]"
          >
            {t('cta.contactUs')}
          </Link>
        </div>
      </div>

      <div className="border-t border-white/20">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-white/60 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>
            © {year} Rayanaa. {t('footer.rights')}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="transition hover:text-white">
              {t('footer.privacy')}
            </Link>
            <Link to="/terms" className="transition hover:text-white">
              {t('footer.terms')}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
