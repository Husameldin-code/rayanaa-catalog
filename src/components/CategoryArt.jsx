import { Soup, Wheat, Droplet, Sprout, Salad, Leaf, Cookie, Snowflake, Cherry, Boxes } from 'lucide-react'

const MAP = {
  'canned-foods': Soup,
  canned: Soup,
  pulses: Wheat,
  'sesame-oil': Droplet,
  'olive-oil': Sprout,
  tahini: Salad,
  'herbs-spices': Leaf,
  herbs: Leaf,
  spices: Leaf,
  'peanut-butter': Cookie,
  'frozen-vegetables': Snowflake,
  'frozen-fruits': Cherry,
}

/** A category's mark — drawn, never photographed. */
export function CategoryIcon({ slug = '', className = '' }) {
  const Icon = MAP[String(slug || '').toLowerCase()] || Boxes
  return <Icon className={className} strokeWidth={1.6} />
}
