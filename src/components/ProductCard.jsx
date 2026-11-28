import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Leaf } from 'lucide-react'
import { useLang } from '../i18n'

/** A product as a listing row — typography and the brand mark, no stock photography. */
export default function ProductCard({ product, categoryName, className = '' }) {
  const { t, lang, isAr } = useLang()
  const Arrow = isAr ? ArrowLeft : ArrowRight
  const [broken, setBroken] = useState(false)

  const name = (lang === 'ar' ? product.nameAr : product.nameEn) || product.nameEn || product.slug
  const desc = (lang === 'ar' ? product.descAr : product.descEn) || product.descEn || ''
  const packaging = (lang === 'ar' ? product.packagingAr : product.packagingEn) || product.packagingEn || ''
  const photo = product.image && !broken ? product.image : ''

  return (
    <Link
      to={`/products/${product.slug}`}
      className={`group flex h-full items-start gap-4 rounded-2xl bg-white p-4 ring-1 ring-primary/10 transition duration-300 hover:-translate-y-0.5 hover:ring-primary/30 hover:shadow-[0_24px_50px_-38px_rgba(11,94,30,0.8)] sm:p-5 ${className}`}
    >
      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-[#0B5E1E] to-[#083f14] ring-1 ring-secondary/40">
        {photo ? (
          <img
            src={photo}
            alt={name}
            loading="lazy"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <Leaf className="h-5 w-5 text-secondary" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-lg leading-snug text-primary">{name}</h3>
          <Arrow className="mt-1 h-4 w-4 shrink-0 text-primary/40 transition group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>

        {categoryName ? (
          <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a6d12]">{categoryName}</p>
        ) : null}

        {desc ? <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#54604a]">{desc}</p> : null}

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-[#7b8770]">
          {packaging ? (
            <span>
              {t('detail.packaging')}: <span className="text-[#3d4a36]">{packaging}</span>
            </span>
          ) : null}
          <span className="font-semibold text-primary underline decoration-secondary/60 decoration-2 underline-offset-4">
            {t('cta.viewDetails')}
          </span>
        </div>
      </div>
    </Link>
  )
}
