import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowLeft, Leaf } from 'lucide-react'
import { useLang } from '../i18n'

/** Large visual product card for the Rayanaa catalogue. */
export default function ProductCard({ product, categoryName, className = '' }) {
  const { t, lang, isAr } = useLang()
  const Arrow = isAr ? ArrowLeft : ArrowRight
  const [broken, setBroken] = useState(false)
  const name = (lang === 'ar' ? product.nameAr : product.nameEn) || product.nameEn || product.slug
  const desc = (lang === 'ar' ? product.descAr : product.descEn) || product.descEn || ''
  const packaging = (lang === 'ar' ? product.packagingAr : product.packagingEn) || product.packagingEn || ''
  const photo = product.image && !broken ? product.image : ''

  return (
    <Link to={`/products/${product.slug}`} className={`group flex h-full flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-primary/10 transition duration-300 hover:-translate-y-1 hover:ring-primary/30 hover:shadow-[0_28px_60px_-40px_rgba(11,94,30,0.8)] ${className}`}>
      <div className="relative flex h-60 w-full shrink-0 items-center justify-center overflow-hidden bg-[#FAF8E6] p-5 sm:h-64">
        <div className="pointer-events-none absolute inset-0 opacity-50" style={{ background: 'radial-gradient(circle at 85% 12%, #D4AF3733, transparent 48%)' }} />
        {photo ? (
          <img src={photo} alt={name} loading="lazy" onError={() => setBroken(true)} className="relative z-10 h-full w-full object-contain transition duration-500 group-hover:scale-[1.04]" />
        ) : (
          <div className="relative z-10 flex h-full w-full flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-[#0B5E1E]/20 bg-white/50 text-primary">
            <span className="inline-flex h-20 w-20 items-center justify-center rounded-2xl bg-[#0B5E1E] text-[#D4AF37] shadow-sm"><Leaf className="h-11 w-11" strokeWidth={1.4} /></span>
            <span className="text-xs font-bold tracking-[0.24em]">RAYANAA</span>
          </div>
        )}
        <span className="absolute bottom-3 end-3 rounded-full border border-[#D4AF37]/60 bg-white/90 px-3 py-1 text-[10px] font-semibold tracking-wide text-[#0B5E1E]">RAYANAA</span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {categoryName ? <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8a6d12]">{categoryName}</p> : null}
        <div className="mt-2 flex items-start justify-between gap-3">
          <h3 className="font-display text-xl leading-snug text-primary sm:text-2xl">{name}</h3>
          <Arrow className="mt-1 h-5 w-5 shrink-0 text-primary/40 transition group-hover:translate-x-0.5 group-hover:text-primary" />
        </div>
        {desc ? <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#54604a]">{desc}</p> : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5 text-xs font-medium text-[#7b8770]">
          {packaging ? <span>{t('detail.packaging')}: <span className="text-[#3d4a36]">{packaging}</span></span> : <span />}
          <span className="font-semibold text-primary underline decoration-secondary/60 decoration-2 underline-offset-4">{t('cta.viewDetails')}</span>
        </div>
      </div>
    </Link>
  )
}
