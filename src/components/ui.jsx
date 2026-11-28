import { useEffect, useState } from 'react'
import { Leaf } from 'lucide-react'

/** Image with a calm loading state and a brand-coloured fallback. */
export function Img({ src, alt = '', className = '', imgClassName = '', label = '', eager = false }) {
  const [state, setState] = useState(src ? 'loading' : 'error')

  useEffect(() => {
    setState(src ? 'loading' : 'error')
  }, [src])

  return (
    <div className={`relative overflow-hidden bg-[#e9eddc] ${className}`}>
      {src && state !== 'error' ? (
        <img
          src={src}
          alt={alt || label}
          loading={eager ? 'eager' : 'lazy'}
          onLoad={() => setState('loaded')}
          onError={() => setState('error')}
          className={`h-full w-full object-cover duration-700 ${
            state === 'loaded' ? 'scale-100 opacity-100' : 'scale-105 opacity-0'
          } ${imgClassName}`}
        />
      ) : null}

      {state !== 'loaded' ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#dfe7cf] via-[#eef1e2] to-[#f4ecc9]">
          {state === 'loading' ? (
            <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary/25 border-t-primary/70" />
          ) : (
            <Leaf className="h-7 w-7 text-primary/30" />
          )}
        </div>
      ) : null}
    </div>
  )
}

/** Staggered entrance wrapper. */
export function Reveal({ children, delay = 0, className = '' }) {
  return (
    <div className={`reveal ${className}`} style={{ animationDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

export function Kicker({ children, className = '' }) {
  return (
    <p className={`text-[11px] font-semibold uppercase tracking-[0.28em] text-secondary ${className}`}>
      {children}
    </p>
  )
}

export function SectionHead({ kicker, title, sub, align = 'start', tone = 'light' }) {
  const alignment = align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-start'
  return (
    <div className={`flex max-w-3xl flex-col gap-4 ${alignment}`}>
      {kicker ? <Kicker>{kicker}</Kicker> : null}
      <h2
        className={`font-display text-3xl leading-tight md:text-4xl lg:text-[2.85rem] ${
          tone === 'dark' ? 'text-white' : 'text-primary'
        }`}
      >
        {title}
      </h2>
      <span className="h-px w-16 bg-secondary/70" />
      {sub ? (
        <p className={`text-[15px] leading-relaxed md:text-base ${tone === 'dark' ? 'text-white/75' : 'text-[#4a5a42]'}`}>
          {sub}
        </p>
      ) : null}
    </div>
  )
}

export function Section({ children, className = '', inner = 'max-w-7xl' }) {
  return (
    <section className={`px-4 py-16 sm:px-6 md:py-24 lg:px-8 ${className}`}>
      <div className={`mx-auto w-full ${inner}`}>{children}</div>
    </section>
  )
}

export function PrimaryLink({ to, children, className = '' }) {
  return (
    <a
      href={`#${to}`}
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_34px_-18px_rgba(11,94,30,0.9)] transition hover:bg-[#0a4d19] active:scale-[0.99] ${className}`}
    >
      {children}
    </a>
  )
}

export function OutlineLink({ to, children, className = '' }) {
  return (
    <a
      href={`#${to}`}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-primary/30 bg-white/70 px-6 py-3 text-sm font-semibold text-primary backdrop-blur transition hover:border-primary hover:bg-primary hover:text-white ${className}`}
    >
      {children}
    </a>
  )
}
