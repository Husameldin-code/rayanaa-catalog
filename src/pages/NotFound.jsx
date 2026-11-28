import { Link } from 'react-router-dom'
import { Leaf } from 'lucide-react'
import { useLang } from '../i18n'

export default function NotFound() {
  const { t } = useLang()
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-[#FAF8E6] px-4 py-20">
      <div className="max-w-md text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Leaf className="h-7 w-7" />
        </span>
        <h1 className="mt-6 font-display text-3xl text-primary md:text-4xl">{t('notFound.title')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#54604a]">{t('notFound.body')}</p>
        <Link
          to="/"
          className="mt-8 inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a4d19]"
        >
          {t('notFound.cta')}
        </Link>
      </div>
    </div>
  )
}
