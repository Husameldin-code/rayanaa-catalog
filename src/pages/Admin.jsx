import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Loader2,
  CheckCircle2,
  LogOut,
  ShieldCheck,
  Package,
  FolderTree,
  FileText,
  Inbox,
  ExternalLink,
} from 'lucide-react'
import { auth } from '../lib/auth'
import { db } from '../lib/db'
import { storage } from '../lib/storage'
import { useLiveShared } from '../lib/useLive'
import { useLang } from '../i18n'
import { useCategories, useProducts, useSettings, slugify } from '../hooks/useSiteData'
import { Img } from '../components/ui'

/* ────────────────────────── small building blocks ────────────────────────── */

/** Strip platform-managed keys so an edit only writes the app's own fields. */
function sanitize(obj) {
  const out = { ...obj }
  ;['id', 'createdAt', 'updatedAt', 'visibleTo', 'writableBy', 'writableFields', 'score'].forEach((k) => delete out[k])
  Object.keys(out).forEach((k) => {
    if (k.startsWith('_')) delete out[k]
  })
  return out
}

function Field({ label, children, wide = false }) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#6b7761]">{label}</span>
      {children}
    </label>
  )
}

function Fieldset({ title, children }) {
  return (
    <fieldset className="rounded-2xl border border-primary/10 bg-[#FAF8E6]/60 p-4">
      <legend className="px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-primary/70">{title}</legend>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

function ImageField({ label, value, onChange }) {
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const upload = async (file) => {
    if (!file) return
    setBusy(true)
    setErr('')
    try {
      const { url } = await storage.upload(file, file.name)
      onChange(url)
    } catch (e) {
      setErr(e?.say || (e?.code === 'PAYLOAD_TOO_LARGE' ? 'File is too large (max 25MB).' : 'Upload failed.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sm:col-span-2">
      <span className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-[#6b7761]">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <Img src={value} alt="" className="h-20 w-28 shrink-0 rounded-xl ring-1 ring-primary/20" />
        <div className="flex-1 space-y-2">
          <input className="field" value={value || ''} onChange={(e) => onChange(e.target.value)} dir="ltr" placeholder="https://…" />
          <div className="flex items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-primary/25 bg-white px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white">
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
              {busy ? 'Uploading…' : 'Upload image'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => upload(e.target.files?.[0])}
                disabled={busy}
              />
            </label>
            {value ? (
              <button
                type="button"
                onClick={() => onChange('')}
                className="rounded-full border border-primary/20 px-3 py-2 text-xs font-medium text-[#6b7761] hover:border-primary/40"
              >
                Clear
              </button>
            ) : null}
          </div>
          {err ? <p className="text-xs text-red-600">{err}</p> : null}
        </div>
      </div>
    </div>
  )
}

function Modal({ title, onClose, children, footer }) {
  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#14210F]/50 backdrop-blur-sm md:items-center"
      style={{ height: 'var(--visual-height, 100dvh)' }}
    >
      <button type="button" aria-label="close" onClick={onClose} className="absolute inset-0 cursor-default" />
      <div
        className="relative flex w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl md:rounded-3xl"
        style={{ maxHeight: 'calc(var(--visual-height, 100dvh) - 1.5rem)' }}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-primary/10 px-5 py-4">
          <h2 className="font-display text-lg text-primary">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/20 text-primary"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer ? <div className="shrink-0 border-t border-primary/10 bg-[#FAF8E6]/60 px-5 py-3">{footer}</div> : null}
      </div>
    </div>,
    document.getElementById('app-shell') || document.body,
  )
}

function DeleteButton({ onDelete }) {
  const [armed, setArmed] = useState(false)
  return (
    <button
      type="button"
      onClick={() => {
        if (armed) onDelete()
        else setArmed(true)
      }}
      onBlur={() => setArmed(false)}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        armed ? 'border-red-500 bg-red-500 text-white' : 'border-red-200 text-red-600 hover:border-red-400'
      }`}
    >
      <Trash2 className="h-3.5 w-3.5" />
      {armed ? 'Confirm' : 'Delete'}
    </button>
  )
}

/* ────────────────────────── products ────────────────────────── */

const EMPTY_PRODUCT = {
  id: '',
  slug: '',
  nameEn: '',
  nameAr: '',
  categorySlug: '',
  image: '',
  descEn: '',
  descAr: '',
  packagingEn: '',
  packagingAr: '',
  sizesEn: '',
  sizesAr: '',
  storageEn: '',
  storageAr: '',
  ingredientsEn: '',
  ingredientsAr: '',
  nutritionEn: '',
  nutritionAr: '',
  specSheet: '',
  status: 'published',
  featured: false,
  order: 0,
}

function ProductsTab({ categories }) {
  const { t, lang } = useLang()
  const { products } = useProducts()
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')

  const open = (product) => {
    setNotice('')
    setEditing(
      product
        ? { ...EMPTY_PRODUCT, ...product, id: product.id }
        : { ...EMPTY_PRODUCT, categorySlug: categories[0]?.slug || '', order: products.length + 1 },
    )
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#54604a]">{t('admin.productsHint')}</p>
        <button
          type="button"
          onClick={() => open(null)}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0a4d19]"
        >
          <Plus className="h-4 w-4" />
          {t('admin.newProduct')}
        </button>
      </div>

      {notice ? (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#eef6e4] px-3.5 py-2.5 text-sm text-primary">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </p>
      ) : null}

      <div className="mt-5 space-y-3">
        {products.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-primary/25 bg-white p-6 text-sm text-[#54604a]">
            {t('admin.products.empty')}
          </p>
        ) : null}
        {products.map((p) => {
          const name = (lang === 'ar' ? p.nameAr : p.nameEn) || p.nameEn || p.slug
          const cat = categories.find((c) => c.slug === p.categorySlug)
          return (
            <div
              key={p.id}
              className="flex flex-col gap-3 rounded-2xl border border-primary/10 bg-white p-3 sm:flex-row sm:items-center"
            >
              <Img src={p.image} alt={name} className="h-16 w-20 shrink-0 rounded-xl" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-primary">{name}</p>
                <p className="truncate text-xs text-[#7b8770]">
                  {cat ? (lang === 'ar' ? cat.nameAr : cat.nameEn) : p.categorySlug} · /{p.slug}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  p.status === 'hidden' ? 'bg-[#eee] text-[#7b8770]' : 'bg-[#eef6e4] text-primary'
                }`}
              >
                {p.status === 'hidden' ? t('admin.status.hidden') : t('admin.status.published')}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  to={`/products/${p.slug}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-primary/20 text-primary/70 hover:text-primary"
                  aria-label="Preview"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => open(p)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3 py-1.5 text-xs font-semibold text-primary hover:border-primary"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  {t('cta.edit')}
                </button>
                <DeleteButton
                  onDelete={async () => {
                    await db.deleteShared('products', p.id)
                    setNotice(t('admin.savedOk'))
                  }}
                />
              </div>
            </div>
          )
        })}
      </div>

      {editing ? (
        <ProductEditor
          initial={editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            setNotice(t('admin.savedOk'))
          }}
        />
      ) : null}
    </div>
  )
}

function ProductEditor({ initial, categories, onClose, onSaved }) {
  const { t } = useLang()
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const setVal = (key) => (value) => setForm((f) => ({ ...f, [key]: value }))

  const save = async () => {
    setError('')
    if (!form.nameEn.trim() && !form.nameAr.trim()) {
      setError('Add the product name in at least one language.')
      return
    }
    const slug = slugify(form.slug || form.nameEn || form.nameAr)
    if (!slug) {
      setError('Add a valid URL slug.')
      return
    }
    setBusy(true)
    try {
      const payload = { ...sanitize(form), slug, order: Number(form.order) || 0 }
      if (form.id) {
        await db.updateShared('products', form.id, payload)
      } else {
        await db.insertShared('products', payload, undefined, { visibleTo: 'public' })
      }
      onSaved()
    } catch (e) {
      setError(e?.say || e?.message || 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      title={initial.id ? t('admin.editProduct') : t('admin.newProduct')}
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          <p className="text-[11px] text-[#7b8770]">{t('admin.langHint')}</p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-primary/20 px-4 py-2 text-sm font-semibold text-primary"
            >
              {t('cta.cancel')}
            </button>
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {busy ? t('cta.saving') : t('cta.save')}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t('admin.field.category')}>
            <select className="field" value={form.categorySlug} onChange={set('categorySlug')}>
              {categories.map((c) => (
                <option key={c.id || c.slug} value={c.slug}>
                  {c.nameEn}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t('admin.field.slug')}>
            <input className="field" value={form.slug} onChange={set('slug')} dir="ltr" placeholder="canned-chickpeas" />
          </Field>
        </div>

        <ImageField label={t('admin.field.image')} value={form.image} onChange={setVal('image')} />

        <Fieldset title="English">
          <Field label={t('admin.field.nameEn')}>
            <input className="field" value={form.nameEn} onChange={set('nameEn')} />
          </Field>
          <Field label={t('admin.field.descEn')}>
            <input className="field" value={form.descEn} onChange={set('descEn')} />
          </Field>
          <Field label={t('admin.field.packaging')}>
            <input className="field" value={form.packagingEn} onChange={set('packagingEn')} />
          </Field>
          <Field label={t('admin.field.sizes')}>
            <input className="field" value={form.sizesEn} onChange={set('sizesEn')} />
          </Field>
          <Field label={t('admin.field.storage')}>
            <input className="field" value={form.storageEn} onChange={set('storageEn')} />
          </Field>
          <Field label={t('admin.field.ingredients')}>
            <input className="field" value={form.ingredientsEn} onChange={set('ingredientsEn')} />
          </Field>
          <Field label={t('admin.field.nutrition')} wide>
            <input className="field" value={form.nutritionEn} onChange={set('nutritionEn')} />
          </Field>
        </Fieldset>

        <Fieldset title="العربية">
          <Field label={t('admin.field.nameAr')}>
            <input className="field" dir="rtl" value={form.nameAr} onChange={set('nameAr')} />
          </Field>
          <Field label={t('admin.field.descAr')}>
            <input className="field" dir="rtl" value={form.descAr} onChange={set('descAr')} />
          </Field>
          <Field label={t('admin.field.packaging')}>
            <input className="field" dir="rtl" value={form.packagingAr} onChange={set('packagingAr')} />
          </Field>
          <Field label={t('admin.field.sizes')}>
            <input className="field" dir="rtl" value={form.sizesAr} onChange={set('sizesAr')} />
          </Field>
          <Field label={t('admin.field.storage')}>
            <input className="field" dir="rtl" value={form.storageAr} onChange={set('storageAr')} />
          </Field>
          <Field label={t('admin.field.ingredients')}>
            <input className="field" dir="rtl" value={form.ingredientsAr} onChange={set('ingredientsAr')} />
          </Field>
          <Field label={t('admin.field.nutrition')} wide>
            <input className="field" dir="rtl" value={form.nutritionAr} onChange={set('nutritionAr')} />
          </Field>
        </Fieldset>

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label={t('admin.field.status')}>
            <select className="field" value={form.status} onChange={set('status')}>
              <option value="published">{t('admin.status.published')}</option>
              <option value="hidden">{t('admin.status.hidden')}</option>
            </select>
          </Field>
          <Field label={t('admin.field.order')}>
            <input className="field" type="number" value={form.order} onChange={set('order')} />
          </Field>
          <Field label={t('admin.field.spec')}>
            <input className="field" dir="ltr" value={form.specSheet} onChange={set('specSheet')} placeholder="https://…" />
          </Field>
        </div>

        <label className="flex items-center gap-3 rounded-xl border border-primary/10 bg-white px-4 py-3">
          <input
            type="checkbox"
            checked={!!form.featured}
            onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))}
            className="h-4 w-4 accent-[#0B5E1E]"
          />
          <span className="text-sm text-[#3d4a36]">{t('admin.field.featured')}</span>
        </label>

        {error ? <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p> : null}
      </div>
    </Modal>
  )
}

/* ────────────────────────── categories ────────────────────────── */

const EMPTY_CATEGORY = {
  id: '',
  slug: '',
  nameEn: '',
  nameAr: '',
  descEn: '',
  descAr: '',
  image: '',
  order: 0,
}

function CategoriesTab() {
  const { t, lang } = useLang()
  const { categories } = useCategories()
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    setError('')
    const slug = slugify(editing.slug || editing.nameEn || editing.nameAr)
    if (!editing.nameEn.trim() && !editing.nameAr.trim()) return setError('Add a category name.')
    if (!slug) return setError('Add a valid URL slug.')
    setBusy(true)
    try {
      const payload = { ...sanitize(editing), slug, order: Number(editing.order) || 0 }
      if (editing.id) await db.updateShared('categories', editing.id, payload)
      else await db.insertShared('categories', payload, undefined, { visibleTo: 'public' })
      setEditing(null)
      setNotice(t('admin.savedOk'))
    } catch (e) {
      setError(e?.say || e?.message || 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-[#54604a]">
          {lang === 'ar' ? 'ترتيب الأقسام يحدد ظهورها على الموقع.' : 'Display order controls how categories appear on the site.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setNotice('')
            setEditing({ ...EMPTY_CATEGORY, order: categories.length + 1 })
          }}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0a4d19]"
        >
          <Plus className="h-4 w-4" />
          {t('admin.newCategory')}
        </button>
      </div>

      {notice ? (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-[#eef6e4] px-3.5 py-2.5 text-sm text-primary">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </p>
      ) : null}

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {categories.map((c) => (
          <div key={c.id} className="flex items-center gap-3 rounded-2xl border border-primary/10 bg-white p-3">
            <Img src={c.image} alt="" className="h-14 w-16 shrink-0 rounded-xl" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-primary">{(lang === 'ar' ? c.nameAr : c.nameEn) || c.nameEn}</p>
              <p className="truncate text-xs text-[#7b8770]">
                #{c.order || 0} · /{c.slug}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setNotice('')
                setEditing({ ...EMPTY_CATEGORY, ...c })
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-3 py-1.5 text-xs font-semibold text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
              {t('cta.edit')}
            </button>
            <DeleteButton
              onDelete={async () => {
                await db.deleteShared('categories', c.id)
                setNotice(t('admin.savedOk'))
              }}
            />
          </div>
        ))}
      </div>

      {editing ? (
        <Modal
          title={editing.id ? t('admin.editCategory') : t('admin.newCategory')}
          onClose={() => setEditing(null)}
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-full border border-primary/20 px-4 py-2 text-sm font-semibold text-primary"
              >
                {t('cta.cancel')}
              </button>
              <button
                type="button"
                onClick={save}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {busy ? t('cta.saving') : t('cta.save')}
              </button>
            </div>
          }
        >
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t('admin.field.nameEn')}>
                <input
                  className="field"
                  value={editing.nameEn}
                  onChange={(e) => setEditing((f) => ({ ...f, nameEn: e.target.value }))}
                />
              </Field>
              <Field label={t('admin.field.nameAr')}>
                <input
                  className="field"
                  dir="rtl"
                  value={editing.nameAr}
                  onChange={(e) => setEditing((f) => ({ ...f, nameAr: e.target.value }))}
                />
              </Field>
              <Field label={t('admin.field.descEn')}>
                <input
                  className="field"
                  value={editing.descEn}
                  onChange={(e) => setEditing((f) => ({ ...f, descEn: e.target.value }))}
                />
              </Field>
              <Field label={t('admin.field.descAr')}>
                <input
                  className="field"
                  dir="rtl"
                  value={editing.descAr}
                  onChange={(e) => setEditing((f) => ({ ...f, descAr: e.target.value }))}
                />
              </Field>
              <Field label={t('admin.field.slug')}>
                <input
                  className="field"
                  dir="ltr"
                  value={editing.slug}
                  onChange={(e) => setEditing((f) => ({ ...f, slug: e.target.value }))}
                />
              </Field>
              <Field label={t('admin.field.order')}>
                <input
                  className="field"
                  type="number"
                  value={editing.order}
                  onChange={(e) => setEditing((f) => ({ ...f, order: e.target.value }))}
                />
              </Field>
            </div>
            <ImageField
              label={t('admin.field.image')}
              value={editing.image}
              onChange={(url) => setEditing((f) => ({ ...f, image: url }))}
            />
            {error ? <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p> : null}
          </div>
        </Modal>
      ) : null}
    </div>
  )
}

/* ────────────────────────── content ────────────────────────── */

const TEXT_FIELDS = [
  { key: 'heroTitle', en: 'Hero headline (EN)', ar: 'العنوان الرئيسي' },
  { key: 'heroSub', en: 'Hero text (EN)', ar: 'نص الواجهة' },
  { key: 'introTitle', en: 'Intro headline (EN)', ar: 'عنوان التعريف' },
  { key: 'introBody', en: 'Intro text (EN)', ar: 'نص التعريف', area: true },
  { key: 'aboutTitle', en: 'About headline (EN)', ar: 'عنوان من نحن' },
  { key: 'aboutBody', en: 'About overview (EN)', ar: 'نص من نحن', area: true },
  { key: 'philosophy', en: 'Philosophy (EN)', ar: 'الفلسفة', area: true },
  { key: 'vision', en: 'Vision (EN)', ar: 'الرؤية' },
  { key: 'mission', en: 'Mission (EN)', ar: 'المهمة' },
  { key: 'values', en: 'Core values — one per line (EN)', ar: 'القيم — سطر لكل قيمة', area: true },
  { key: 'quality', en: 'Quality commitment (EN)', ar: 'الالتزام بالجودة', area: true },
  { key: 'customers', en: 'Customer commitment (EN)', ar: 'الالتزام تجاه العملاء', area: true },
]

function ContentTab() {
  const { t } = useLang()
  const { settings } = useSettings()
  const [form, setForm] = useState(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (settings && !form) setForm({ ...settings })
  }, [settings, form])

  const imageFields = [
    { key: 'logo', label: 'Logo' },
    { key: 'heroImage', label: 'Home hero image (leave empty to use the Rayanaa brand board)' },
    { key: 'aboutImage', label: 'About page image (leave empty to use the Rayanaa brand board)' },
  ]

  const contactFields = [
    { key: 'contactEmail', label: 'Email' },
    { key: 'contactPhone', label: 'Phone' },
    { key: 'contactWhatsapp', label: 'WhatsApp' },
    { key: 'mapQuery', label: 'Map location (address or place name)' },
    { key: 'socialInstagram', label: 'Instagram URL' },
    { key: 'socialFacebook', label: 'Facebook URL' },
    { key: 'socialLinkedin', label: 'LinkedIn URL' },
  ]

  const seoFields = [
    { key: 'seoTitle', en: 'Meta title (EN)', ar: 'عنوان الصفحة' },
    { key: 'seoDesc', en: 'Meta description (EN)', ar: 'وصف الصفحة', area: true },
  ]

  const save = async () => {
    if (!form) return
    setBusy(true)
    setError('')
    try {
      const payload = sanitize(form)
      await db.upsertShared('settings', payload, settings?.id || 'site', { visibleTo: 'public' })
      setNotice(t('admin.savedOk'))
    } catch (e) {
      setError(e?.say || e?.message || 'Could not save.')
    } finally {
      setBusy(false)
    }
  }

  if (!form) return <p className="text-sm text-[#54604a]">Loading…</p>

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-primary/10 bg-white p-4">
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-primary/70">
          {t('admin.contentHero')}
        </h3>
        <div className="space-y-3">
          {imageFields.map((f) => (
            <ImageField
              key={f.key}
              label={f.label}
              value={form[f.key]}
              onChange={(url) => setForm((prev) => ({ ...prev, [f.key]: url }))}
            />
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-primary/10 bg-white p-4">
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-primary/70">
          {t('admin.contentIntro')} · {t('admin.contentAbout')}
        </h3>
        <div className="space-y-4">
          {TEXT_FIELDS.map((f) => (
            <div key={f.key} className="grid gap-3 sm:grid-cols-2">
              <Field label={f.en}>
                {f.area ? (
                  <textarea
                    className="field min-h-[80px]"
                    value={form[f.key + 'En'] || ''}
                    onChange={set(f.key + 'En')}
                  />
                ) : (
                  <input className="field" value={form[f.key + 'En'] || ''} onChange={set(f.key + 'En')} />
                )}
              </Field>
              <Field label={f.ar}>
                {f.area ? (
                  <textarea
                    className="field min-h-[80px]"
                    dir="rtl"
                    value={form[f.key + 'Ar'] || ''}
                    onChange={set(f.key + 'Ar')}
                  />
                ) : (
                  <input className="field" dir="rtl" value={form[f.key + 'Ar'] || ''} onChange={set(f.key + 'Ar')} />
                )}
              </Field>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-primary/10 bg-white p-4">
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-primary/70">
          {t('admin.contentContact')}
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {contactFields.map((f) => (
            <Field key={f.key} label={f.label}>
              <input className="field" dir="ltr" value={form[f.key] || ''} onChange={set(f.key)} />
            </Field>
          ))}
          <Field label="Address (EN)">
            <input className="field" value={form.addressEn || ''} onChange={set('addressEn')} />
          </Field>
          <Field label="العنوان (AR)">
            <input className="field" dir="rtl" value={form.addressAr || ''} onChange={set('addressAr')} />
          </Field>
        </div>
      </div>

      <div className="rounded-2xl border border-primary/10 bg-white p-4">
        <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.18em] text-primary/70">
          {t('admin.contentSeo')}
        </h3>
        <div className="space-y-3">
          {seoFields.map((f) => (
            <div key={f.key} className="grid gap-3 sm:grid-cols-2">
              <Field label={f.en}>
                {f.area ? (
                  <textarea className="field min-h-[70px]" value={form[f.key + 'En'] || ''} onChange={set(f.key + 'En')} />
                ) : (
                  <input className="field" value={form[f.key + 'En'] || ''} onChange={set(f.key + 'En')} />
                )}
              </Field>
              <Field label={f.ar}>
                {f.area ? (
                  <textarea
                    className="field min-h-[70px]"
                    dir="rtl"
                    value={form[f.key + 'Ar'] || ''}
                    onChange={set(f.key + 'Ar')}
                  />
                ) : (
                  <input className="field" dir="rtl" value={form[f.key + 'Ar'] || ''} onChange={set(f.key + 'Ar')} />
                )}
              </Field>
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-red-700">{error}</p> : null}
      {notice ? (
        <p className="flex items-center gap-2 rounded-xl bg-[#eef6e4] px-3.5 py-2.5 text-sm text-primary">
          <CheckCircle2 className="h-4 w-4" />
          {notice}
        </p>
      ) : null}

      <div className="sticky bottom-3 z-10 flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white shadow-lg disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {busy ? t('cta.saving') : t('cta.save')}
        </button>
      </div>
    </div>
  )
}

/* ────────────────────────── inquiries ────────────────────────── */

const STATUSES = ['new', 'contacted', 'progress', 'completed']
const STATUS_LABEL = {
  new: 'admin.inq.new',
  contacted: 'admin.inq.contacted',
  progress: 'admin.inq.progress',
  completed: 'admin.inq.completed',
}

function InquiryCard({ row }) {
  const { t, lang } = useLang()
  const [notes, setNotes] = useState(row.notes || '')
  const [status, setStatus] = useState(row.status || 'new')
  const [busy, setBusy] = useState(false)
  const [saved, setSaved] = useState(false)

  const save = async () => {
    setBusy(true)
    try {
      await db.updateShared('inquiries', row.id, { status, notes })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } finally {
      setBusy(false)
    }
  }

  const date = row.createdAt ? new Date(row.createdAt) : null

  return (
    <div className="rounded-2xl border border-primary/10 bg-white p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-primary">
            {row.name}
            {row.company ? <span className="text-[#7b8770]"> · {row.company}</span> : null}
          </p>
          <p className="mt-0.5 text-xs text-[#7b8770]" dir="ltr">
            {row.email} {row.phone ? `· ${row.phone}` : ''} {row.country ? `· ${row.country}` : ''}
          </p>
        </div>
        <span className="rounded-full bg-[#FAF8E6] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
          {row.kind === 'partnership' ? t('admin.inq.partnership') : t('admin.inq.contact')}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 text-sm text-[#3d4a36]">
        {row.subject ? <p className="font-medium">{row.subject}</p> : null}
        {row.businessType ? (
          <p className="text-xs text-[#7b8770]">
            {t('form.businessType')}: {row.businessType}
          </p>
        ) : null}
        {row.categories?.length ? (
          <p className="text-xs text-[#7b8770]">
            {t('form.categories')}: {row.categories.join(', ')}
          </p>
        ) : null}
        {row.quantity ? (
          <p className="text-xs text-[#7b8770]">
            {t('form.quantity')}: {row.quantity}
          </p>
        ) : null}
        {row.message ? <p className="whitespace-pre-line leading-relaxed">{row.message}</p> : null}
        {date ? (
          <p className="pt-1 text-[11px] text-[#9aa591]">
            {date.toLocaleString(lang === 'ar' ? 'ar-EG-u-nu-latn' : 'en-GB', {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </p>
        ) : null}
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-[10rem_1fr_auto] sm:items-start">
        <select className="field py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(STATUS_LABEL[s])}
            </option>
          ))}
        </select>
        <input
          className="field py-2 text-sm"
          placeholder={t('admin.inq.notes')}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button
          type="button"
          onClick={save}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {saved ? t('cta.saved') : t('cta.save')}
        </button>
      </div>
    </div>
  )
}

function InquiriesTab() {
  const { t } = useLang()
  const { data, loading } = useLiveShared('inquiries', { order: '-createdAt' })
  const rows = useMemo(() => data || [], [data])

  if (loading) return <p className="text-sm text-[#54604a]">Loading…</p>
  if (!rows.length)
    return (
      <p className="rounded-2xl border border-dashed border-primary/25 bg-white p-6 text-sm text-[#54604a]">
        {t('admin.emptyInquiries')}
      </p>
    )

  return (
    <div className="space-y-3">
      {rows.map((row) => (
        <InquiryCard key={row.id} row={row} />
      ))}
    </div>
  )
}

/* ────────────────────────── page ────────────────────────── */

export default function Admin() {
  const { t } = useLang()
  const [user, setUser] = useState(() => auth.getCurrentUser())
  const [isOwner, setIsOwner] = useState(() => auth.isAppOwner())
  const [tab, setTab] = useState('products')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loginBusy, setLoginBusy] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    setLoginError('')
    setLoginBusy(true)
    try {
      await auth.signIn(loginEmail, loginPassword)
      setLoginPassword('')
    } catch (error) {
      setLoginError(error?.message || 'Sign-in failed. Please check your email and password.')
    } finally {
      setLoginBusy(false)
    }
  }

  useEffect(() => {
    const unsub = auth.onAuthChange((u) => {
      setUser(u)
      setIsOwner(auth.isAppOwner())
    })
    return () => {
      if (typeof unsub === 'function') unsub()
    }
  }, [])

  const { categories } = useCategories()

  if (!user || !isOwner) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#FAF8E6] px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-primary/10 bg-white p-8 text-center shadow-[0_30px_70px_-50px_rgba(11,94,30,0.9)]">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" />
          </span>
          <h1 className="mt-5 font-display text-2xl text-primary">{t('admin.gateTitle')}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#54604a]">{t('admin.gateBody')}</p>
          {user && !isOwner ? <p className="mt-3 text-sm font-medium text-red-600">{t('admin.notOwner')}</p> : null}
          <form onSubmit={handleLogin} className="mt-6 space-y-3 text-left">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#54604a]">Administrator email</span>
              <input
                className="field w-full"
                type="email"
                autoComplete="username"
                required
                value={loginEmail}
                onChange={(event) => setLoginEmail(event.target.value)}
                dir="ltr"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[#54604a]">Password</span>
              <input
                className="field w-full"
                type="password"
                autoComplete="current-password"
                required
                value={loginPassword}
                onChange={(event) => setLoginPassword(event.target.value)}
                dir="ltr"
              />
            </label>
            {loginError ? <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{loginError}</p> : null}
            <button
              type="submit"
              disabled={loginBusy}
              className="inline-flex w-full items-center justify-center rounded-full bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0a4d19] disabled:opacity-60"
            >
              {loginBusy ? 'Signing in…' : t('cta.signIn')}
            </button>
          </form>
          <Link to="/" className="mt-4 inline-block text-xs font-medium text-[#7b8770] underline">
            {t('notFound.cta')}
          </Link>
        </div>
      </div>
    )
  }

  const TABS = [
    { id: 'products', label: t('admin.tab.products'), Icon: Package },
    { id: 'categories', label: t('admin.tab.categories'), Icon: FolderTree },
    { id: 'content', label: t('admin.tab.content'), Icon: FileText },
    { id: 'inquiries', label: t('admin.tab.inquiries'), Icon: Inbox },
  ]

  return (
    <div className="min-h-full bg-[#FAF8E6]">
      <div className="border-b border-primary/10 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6 lg:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-secondary">Rayanaa</p>
            <h1 className="mt-1 font-display text-2xl text-primary md:text-3xl">{t('admin.title')}</h1>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {t('nav.home')}
            </Link>
            <button
              type="button"
              onClick={() => auth.signOut()}
              className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 px-4 py-2 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t('cta.signOut')}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition ${
                tab === id
                  ? 'border-primary bg-primary text-white'
                  : 'border-primary/20 bg-white text-[#3d4a36] hover:border-primary/50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {tab === 'products' ? <ProductsTab categories={categories} /> : null}
        {tab === 'categories' ? <CategoriesTab /> : null}
        {tab === 'content' ? <ContentTab /> : null}
        {tab === 'inquiries' ? <InquiriesTab /> : null}
      </div>
    </div>
  )
}
