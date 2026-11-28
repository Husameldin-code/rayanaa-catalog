import { useMemo } from 'react'
import catalog from '../data/catalog.json'

const categoriesData = catalog.categories || []
const productsData = catalog.products || []
const settingsData = catalog.settings || {}

export function useCategories() {
  const categories = useMemo(() => [...categoriesData].sort((a,b) => (a.order || 0) - (b.order || 0)), [])
  return { categories, loading: false }
}

export function useProducts() {
  const products = useMemo(() => [...productsData].sort((a,b) => (a.order || 0) - (b.order || 0)), [])
  const published = products.filter((p) => p.status !== 'hidden' && p.status !== 'draft')
  return { products, published, loading: false }
}

export function useSettings() {
  return { settings: settingsData, loading: false }
}

export function slugify(input) {
  return String(input || '').toLowerCase().trim().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60)
}
