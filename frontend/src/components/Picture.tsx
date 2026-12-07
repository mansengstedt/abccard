/** Visar en bild som antingen är en emoji eller en URL/sökväg till en bildfil. */
export function Picture({ value, alt, className }: { value: string; alt?: string; className?: string }) {
  const isUrl = /^(https?:|\/|data:)/.test(value)
  return isUrl ? (
    <img className={`picture picture-img ${className ?? ''}`} src={value} alt={alt ?? ''} draggable={false} />
  ) : (
    <span className={`picture picture-emoji ${className ?? ''}`} role="img" aria-label={alt}>
      {value}
    </span>
  )
}
