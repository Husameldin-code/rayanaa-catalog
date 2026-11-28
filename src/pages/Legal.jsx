import { useLang } from '../i18n'

export default function Legal({ kind }) {
  const { t } = useLang()
  const isPrivacy = kind === 'privacy'
  const title = isPrivacy ? t('legal.privacyTitle') : t('legal.termsTitle')
  const body = isPrivacy ? t('legal.privacyBody') : t('legal.termsBody')
  const paragraphs = Array.isArray(body) ? body : [String(body)]

  return (
    <div className="bg-[#FAF8E6]">
      <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 md:py-20 lg:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-secondary">Rayanaa</p>
        <h1 className="mt-4 font-display text-3xl leading-tight text-primary md:text-4xl">{title}</h1>
        <span className="mt-5 block h-px w-16 bg-secondary/70" />
        <p className="mt-4 text-xs text-[#7b8770]">
          {t('legal.updated')}: {new Date().getFullYear()}
        </p>
        <div className="mt-8 space-y-5">
          {paragraphs.map((p, i) => (
            <p key={i} className="text-[15px] leading-relaxed text-[#4a5a42]">
              {p}
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}
