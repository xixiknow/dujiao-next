export type TerraPartner = { enabled: boolean; name: string; logo: string }
export type TerraPartnerSettings = TerraPartner & { category_overrides: Record<string, TerraPartner> }

export function normalizeTerraPartner(raw: unknown, defaultName: string): TerraPartnerSettings {
  const source = (raw ?? {}) as Partial<TerraPartnerSettings>
  const partner = (item: Partial<TerraPartner>, fallback = ''): TerraPartner => ({
    enabled: item.enabled !== false,
    name: typeof item.name === 'string' ? item.name.trim() : fallback,
    logo: typeof item.logo === 'string' ? item.logo.trim() : '',
  })
  const overrides: Record<string, TerraPartner> = {}
  for (const [id, item] of Object.entries(source.category_overrides ?? {})) {
    if (/^[1-9]\d*$/.test(id) && item && typeof item === 'object') overrides[id] = partner(item)
  }
  return { ...partner(source, source.logo ? '' : defaultName), category_overrides: overrides }
}
