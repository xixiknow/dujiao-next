<script setup lang="ts">
import { computed, nextTick, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { adminAPI } from '@/api/admin'
import type { AdminCategory } from '@/api/types'
import MediaPicker from '@/components/admin/MediaPicker.vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { useAdminAuthStore } from '@/stores/auth'
import { buildAdminCategoryPath, createAdminCategoryChildCountMap, createAdminCategoryMap, flattenAdminCategories, isAdminProductCategorySelectable } from '@/utils/category'
import { getLocalizedText } from '@/utils/format'
import { getImageUrl } from '@/utils/image'
import type { TerraPartner, TerraPartnerSettings } from '@/utils/terraPartner'

const props = defineProps<{ config: TerraPartnerSettings }>()
const { t } = useI18n()
const auth = useAdminAuthStore()
const categories = ref<AdminCategory[]>([])
const categoryError = ref(false)
const selected = ref('')
const picker = ref<InstanceType<typeof MediaPicker>>()
const editing = ref<TerraPartner>()

onMounted(async () => {
  if (!auth.hasPermission('GET:/admin/categories')) {
    categoryError.value = true
    return
  }
  try {
    const res = await adminAPI.getCategories({ type: 'product' })
    categories.value = res.data.data || []
  } catch {
    categoryError.value = true
  }
})

const categoryMap = computed(() => createAdminCategoryMap(categories.value))
const categoryLabel = (id: string) => buildAdminCategoryPath(
  categoryMap.value.get(Number(id)), categoryMap.value, (item) => getLocalizedText(item.name),
) || '#' + id

const available = computed(() => {
  const counts = createAdminCategoryChildCountMap(categories.value)
  return flattenAdminCategories(categories.value)
    .filter(({ category }) => isAdminProductCategorySelectable(category, counts) && !props.config.category_overrides[category.id])
    .map(({ category }) => String(category.id))
})
const rows = computed(() => [
  { id: '', partner: props.config },
  ...Object.entries(props.config.category_overrides).map(([id, partner]) => ({ id, partner })),
])

function addCategory() {
  if (!available.value.includes(selected.value)) return
  props.config.category_overrides[selected.value] = { enabled: true, name: '', logo: '' }
  selected.value = ''
}

async function chooseLogo(partner: TerraPartner) {
  editing.value = partner
  await nextTick()
  picker.value?.openPicker()
}
</script>

<template>
  <section class="rounded-xl border border-border bg-card">
    <div class="flex items-center justify-between gap-4 rounded-t-xl bg-muted/40 px-6 py-4">
      <div>
        <h2 id="terra-partner-title" class="text-lg font-semibold">{{ t('admin.settings.partner.title') }}</h2>
        <p class="mt-1 text-xs text-muted-foreground">{{ t('admin.settings.partner.hint') }}</p>
      </div>
      <Switch v-model="config.enabled" aria-labelledby="terra-partner-title" />
    </div>
    <template v-if="config.enabled">
      <div v-for="{ id, partner } in rows" :key="id" class="space-y-3 border-t px-6 py-5">
        <div class="flex flex-wrap items-center gap-3">
          <h3 :id="'partner-' + id" class="text-sm font-semibold">{{ id ? categoryLabel(id) : t('admin.settings.partner.default') }}</h3>
          <template v-if="id">
            <Switch v-model="partner.enabled" :aria-labelledby="'partner-' + id" />
            <Button type="button" variant="ghost" size="sm" class="ml-auto" @click="delete config.category_overrides[id]">
              {{ t('admin.settings.partner.reset') }}
            </Button>
          </template>
        </div>
        <div v-if="partner.enabled" class="grid gap-4 md:grid-cols-[1fr_2fr]">
          <div class="space-y-2">
            <Label :for="'partner-name-' + id">{{ t('admin.settings.partner.name') }}</Label>
            <Input :id="'partner-name-' + id" v-model="partner.name" maxlength="60" />
          </div>
          <div class="space-y-2">
            <Label :for="'partner-logo-' + id">{{ t('admin.settings.partner.logo') }}</Label>
            <div class="flex items-center gap-2">
              <img v-if="partner.logo" :src="getImageUrl(partner.logo)" class="size-9 shrink-0 rounded-md border object-contain" alt="" />
              <Input :id="'partner-logo-' + id" v-model="partner.logo" class="min-w-0" :placeholder="t('admin.settings.partner.logoHint')" />
              <Button v-if="auth.hasPermission('GET:/admin/media')" type="button" variant="outline" @click="chooseLogo(partner)">
                {{ t('admin.settings.brand.siteLogoSelect') }}
              </Button>
            </div>
          </div>
        </div>
        <p v-if="!id" class="text-xs text-muted-foreground">{{ t('admin.settings.partner.emptyHint') }}</p>
      </div>
      <div class="flex flex-wrap items-center gap-3 border-t px-6 py-4">
        <span v-if="categoryError" class="text-xs text-muted-foreground">{{ t('admin.settings.partner.unavailable') }}</span>
        <template v-else>
          <Select v-model="selected" :disabled="!available.length">
            <SelectTrigger class="w-full sm:w-64">
              <SelectValue :placeholder="t('admin.settings.partner.category')" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="id in available" :key="id" :value="id">{{ categoryLabel(id) }}</SelectItem>
            </SelectContent>
          </Select>
          <Button type="button" variant="outline" :disabled="!selected" @click="addCategory">
            {{ t('admin.settings.partner.add') }}
          </Button>
        </template>
      </div>
      <MediaPicker v-if="editing" ref="picker" v-model="editing.logo" scene="common" dialog-only />
    </template>
  </section>
</template>
