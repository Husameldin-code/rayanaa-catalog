import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { CheckCircle2, Loader2, AlertCircle } from 'lucide-react'
import { useLang } from '../i18n'
import { useCategories } from '../hooks/useSiteData'
import { db } from '../lib/db'

const BUSINESS_TYPES = [
  'importer',
  'distributor',
  'wholesaler',
  'retailer',
  'supermarket',
  'restaurant',
  'hotel',
  'foodservice',
]

const TYPE_LABELS = {
  importer: { en: 'Importer', ar: 'مستورد' },
  distributor: { en: 'Distributor', ar: 'موزّع' },
  wholesaler: { en: 'Wholesaler', ar: 'تاجر جملة' },
  retailer: { en: 'Retailer', ar: 'بائع تجزئة' },
  supermarket: { en: 'Supermarket', ar: 'متجر كبير' },
  restaurant: { en: 'Restaurant', ar: 'مطعم' },
  hotel: { en: 'Hotel', ar: 'فندق' },
  foodservice: { en: 'Food service', ar: 'خدمات غذائية' },
}

export default function InquiryForm({ variant = 'partnership' }) {
  const { t, lang } = useLang()
  const { categories } = useCategories()
  const isPartnership = variant === 'partnership'

  const empty = {
    name: '',
    company: '',
    email: '',
    phone: '',
    country: '',
    businessType: '',
    categories: [],
    quantity: '',
    subject: '',
    message: '',
  }

  const [form, setForm] = useState(empty)
  const [status, setStatus] = useState('idle') // idle | sending | done | error
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const toggleCategory = (slug) =>
    setForm((f) => ({
      ...f,
      categories: f.categories.includes(slug)
        ? f.categories.filter((s) => s !== slug)
        : [...f.categories, slug],
    }))

 const submit = async (e) => {
  e.preventDefault()
  setError('')

  if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
    setStatus('error')
    setError(t('form.required'))
    return
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    setStatus('error')
    setError(t('form.badEmail'))
    return
  }

  setStatus('sending')

  const subject =
    form.subject.trim() ||
    (isPartnership ? 'Rayanaa business inquiry' : 'Rayanaa website inquiry')

  const message = [
    form.message.trim(),
    '',
    `Company: ${form.company.trim()}`,
    `Country: ${form.country.trim()}`,
    `Business type: ${form.businessType}`,
    `Categories: ${form.categories.join(', ')}`,
    `Estimated quantity: ${form.quantity.trim()}`,
    `Language: ${lang}`,
  ].join('\n')

  try {
    // Save the inquiry first so it is safely stored even if email notification fails.
    await db.insertShared('inquiries', {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      subject,
      message: form.message.trim(),
      kind: variant,
      language: lang,
    })

    try {
      await emailjs.send(
        'service_gqogfmx',
        'template_mf2yh6d',
        {
          user_name: form.name.trim(),
          user_email: form.email.trim(),
          user_phone: form.phone.trim(),
          subject,
          message,
        },
        { publicKey: '4l3k8JmROcaMYhnY0' }
      )
    } catch (emailError) {
      // The database copy is already safe; keep the customer-facing submission successful.
      console.error('Inquiry saved, but EmailJS notification failed:', emailError)
    }

    setStatus('done')
    setForm(empty)
  } catch (err) {
    console.error('Inquiry save error:', err)
    setStatus('error')
    setError(
      lang === 'ar'
        ? 'تعذر حفظ رسالتك. يرجى المحاولة مرة أخرى.'
        : 'Your message could not be saved. Please try again.'
    )
  }
  }

  if (status === 'done') {
    return (      <div className="flex flex-col items-start gap-4 rounded-3xl border border-primary/10 bg-white p-8 shadow-[0_24px_60px_-45px_rgba(11,94,30,0.8)]">
        <CheckCircle2 className="h-10 w-10 text-[#6CB33F]" />
        <div>
          <h3 className="font-display text-2xl text-primary">{t('form.success')}</h3>
          <p className="mt-2 text-sm text-[#54604a]">{t('form.successBody')}</p>
        </div>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="rounded-full border border-primary/25 px-5 py-2.5 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
        >
          {t('form.sendAnother')}
        </button>
      </div>
    )
  }

  return (
    <form
      onSubmit={submit}
      className="rounded-3xl border border-primary/10 bg-white p-6 shadow-[0_24px_60px_-45px_rgba(11,94,30,0.8)] sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.name')} *</span>
          <input className="field" value={form.name} onChange={set('name')} autoComplete="name" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.email')} *</span>
          <input className="field" value={form.email} onChange={set('email')} type="email" dir="ltr" autoComplete="email" />
        </label>

        {isPartnership ? (
          <>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.company')}</span>
              <input className="field" value={form.company} onChange={set('company')} autoComplete="organization" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.phone')}</span>
              <input className="field" value={form.phone} onChange={set('phone')} dir="ltr" autoComplete="tel" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.country')}</span>
              <input className="field" value={form.country} onChange={set('country')} autoComplete="country-name" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.businessType')}</span>
              <select className="field" value={form.businessType} onChange={set('businessType')}>
                <option value="">{t('form.selectType')}</option>
                {BUSINESS_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {TYPE_LABELS[type][lang] || TYPE_LABELS[type].en}
                  </option>
                ))}
              </select>
            </label>
          </>
        ) : (
          <>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.phone')}</span>
              <input className="field" value={form.phone} onChange={set('phone')} dir="ltr" autoComplete="tel" />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.subject')}</span>
              <input className="field" value={form.subject} onChange={set('subject')} />
            </label>
          </>
        )}
      </div>

      {isPartnership ? (
        <>
          <div className="mt-5">
            <span className="mb-2 block text-xs font-semibold text-[#3d4a36]">{t('form.categories')}</span>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => {
                const active = form.categories.includes(c.slug)
                return (
                  <button
                    key={c.id || c.slug}
                    type="button"
                    onClick={() => toggleCategory(c.slug)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-primary bg-primary text-white'
                        : 'border-primary/20 bg-[#FAF8E6] text-[#3d4a36] hover:border-primary/50'
                    }`}
                  >
                    {(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn}
                  </button>
                )
              })}
            </div>
          </div>

          <label className="mt-5 block">
            <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.quantity')}</span>
            <input className="field" value={form.quantity} onChange={set('quantity')} />
          </label>
        </>
      ) : null}

      <label className="mt-5 block">
        <span className="mb-1.5 block text-xs font-semibold text-[#3d4a36]">{t('form.message')} *</span>
        <textarea className="field min-h-[130px] resize-y" value={form.message} onChange={set('message')} />
      </label>

      {status === 'error' && error ? (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}

      <button
        type="submit"
        disabled={status === 'sending'}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#0a4d19] disabled:opacity-70 sm:w-auto"
      >
        {status === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {status === 'sending' ? t('cta.sending') : t('cta.sendInquiry')}
      </button>
    </form>
  )
}
