import type { Category } from '../types'

/** Symbolerna för valda kategorier; namnet visas som tips och läses av skärmläsare. */
export function CategoryIcons({ selected, categories }: { selected: string[]; categories: Category[] }) {
  const shown = categories.filter((c) => selected.includes(c.code))
  if (shown.length === 0) return null
  return (
    <span className="category-icons">
      {shown.map((c) => (
        <span key={c.code} role="img" aria-label={c.name} title={c.name}>
          {c.icon}
        </span>
      ))}
    </span>
  )
}
