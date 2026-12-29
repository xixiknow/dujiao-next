type Partner = { enabled?: boolean; name?: string; logo?: string }
type PartnerConfig = Partner & { category_overrides?: Record<string, Partner> }

// A category replaces the entire mark, so it never inherits another partner's logo.
export function resolvePartner(config: PartnerConfig | undefined, categoryId: number | string | undefined, defaultName: string) {
  if (config?.enabled === false) return null
  const override = categoryId ? config?.category_overrides?.[categoryId] : undefined
  const partner = override ?? config
  if (partner?.enabled === false) return null
  const logo = typeof partner?.logo === 'string' ? partner.logo.trim() : ''
  const name = typeof partner?.name === 'string' ? partner.name.trim() : (logo || override ? '' : defaultName)
  if (!name && !logo) return null
  return { name, logo, builtin: !logo && name === defaultName }
}
