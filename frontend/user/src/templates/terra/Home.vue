<template>
  <div class="terra-page">
    <TerraHero v-if="isHome" @shop="scrollToShop" />
    <section ref="shelf" class="terra-wrap pb-14" :aria-label="t('nav.products')">
      <div class="tools">
        <nav class="categories" :aria-label="t('products.categoryLabel')">
          <button type="button" :aria-pressed="selectedCategory === null" @click="selectCategory(null)">
            {{ t('products.allCategories') }}
          </button>
          <button
            v-for="group in categoryGroups" :key="group.id" type="button"
            :aria-pressed="group.id === activeGroup?.id" @click="selectCategory(group.id)"
          >
            {{ getLocalizedText(group.name) }}
          </button>
        </nav>
        <div class="flex shrink-0 items-center gap-3">
          <label class="search">
            <Search class="size-4 shrink-0" aria-hidden="true" />
            <input
              ref="search" v-model="searchQuery" type="search"
              :aria-label="t('products.searchLabel')" :placeholder="t('products.searchPlaceholder')"
              class="min-w-0 flex-1 bg-transparent text-[13px] text-foreground outline-none"
              @keydown.enter="onSearch"
            />
            <kbd v-if="!searchQuery" aria-hidden="true" class="hidden rounded border px-1.5 text-xs lg:block">/</kbd>
          </label>
          <div class="modes">
            <button type="button" :aria-pressed="!row" :aria-label="t('terra.grid')" :title="t('terra.grid')" @click="row = false">
              <LayoutGrid class="size-4" />
            </button>
            <button type="button" :aria-pressed="row" :aria-label="t('terra.list')" :title="t('terra.list')" @click="row = true">
              <List class="size-4" />
            </button>
          </div>
        </div>
      </div>
      <div v-if="activeGroup?.children.length" class="mb-5 flex flex-wrap gap-2">
        <button
          v-for="item in [activeGroup, ...activeGroup.children]" :key="item.id" type="button"
          class="rounded-md border px-3 py-1.5 text-sm aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          :aria-pressed="item.id === selectedCategory" @click="selectCategory(item.id)"
        >
          {{ getLocalizedText(item.name) }}
        </button>
      </div>

      <div v-if="loading" :class="row ? 'space-y-5' : 'shelf-grid'" aria-hidden="true">
        <div v-for="i in 8" :key="i" class="theme-skeleton rounded-lg" :class="row ? 'h-24' : 'aspect-square'"></div>
      </div>
      <template v-else-if="products.length">
        <div :class="{ 'shelf-grid': !row }">
          <TerraProductCard
            v-for="product in products" :key="product.id"
            :product="product" :row="row"
            :category="getLocalizedText(product.category?.name) || getLocalizedText(categoryMap.get(product.category_id)?.name)"
            @buy="quickProduct = product; quickVisible = true"
          />
        </div>
        <PaginationNav
          :current-page="currentPage" :total-pages="totalPages" :loading="loading"
          compact :scroll-top="false" @change-page="changePage"
        />
      </template>
      <EmptyState
        v-else :icon="filtered ? 'search' : 'package'"
        :title="filtered ? t('products.emptyFiltered') : t('products.empty')"
      >
        <template v-if="filtered" #action>
          <Button variant="secondary" @click="clearSearch(); selectCategory(null)">{{ t('products.clearFilters') }}</Button>
        </template>
      </EmptyState>
    </section>

    <ProductQuickBuy v-if="quickProduct" v-model:visible="quickVisible" :product="quickProduct" />
    <AnnouncementModal v-if="announcement" v-model:visible="announcementVisible" :announcement="announcement" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { LayoutGrid, List, Search } from 'lucide-vue-next'
import { Button } from '../../components/ui/button'
import AnnouncementModal from '../../components/AnnouncementModal.vue'
import ProductQuickBuy from '../../components/ProductQuickBuy.vue'
import PaginationNav from '../../components/PaginationNav.vue'
import EmptyState from '../../components/EmptyState.vue'
import { useAnnouncement, type HomeAnnouncement } from '../../composables/useAnnouncement'
import { useNavConfig } from '../../composables/useNavConfig'
import { usePageSeo } from '../../composables/usePageSeo'
import { useLocalized } from '../../composables/useProduct'
import { useProductList } from '../../composables/useProductList'
import { useAppStore } from '../../stores/app'
import TerraHero from './TerraHero.vue'
import TerraProductCard from './TerraProductCard.vue'

const { t } = useI18n()
const route = useRoute()
const app = useAppStore()
const { getLocalizedText } = useLocalized()
const { isListMode } = useNavConfig()
const isHome = computed(() => route.name === 'home')
const row = ref(isListMode.value)
const quickProduct = ref()
const quickVisible = ref(false)
const shelf = ref<HTMLElement>()
const search = ref<HTMLInputElement>()
const getScrollTop = () => Math.max(0, (shelf.value?.getBoundingClientRect().top ?? 0) + window.scrollY - 76)
const scrollToShop = () => {
  window.scrollTo({ top: getScrollTop(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}
const {
  loading, products, selectedCategory, searchQuery, currentPage, totalPages, categoryGroups, categoryMap,
  selectCategory, changePage, clearSearch, onSearch, initialize, cleanup,
} = useProductList({ pageSize: 24, homeRouteName: isListMode.value ? 'home' : 'products', getScrollTop })
const filtered = computed(() => !!(searchQuery.value || selectedCategory.value))
const activeGroup = computed(() => categoryGroups.value.find(group =>
  group.id === selectedCategory.value || group.children.some(child => child.id === selectedCategory.value),
))

usePageSeo({
  canonicalPath: () => route.path,
  title: () => {
    if (isHome.value) return undefined
    return getLocalizedText(categoryMap.value.get(selectedCategory.value ?? 0)?.name) || t('nav.products')
  },
})

const { shouldShow } = useAnnouncement()
const announcement = ref<HomeAnnouncement | null>(null)
const announcementVisible = ref(false)
watch(isHome, (home) => {
  const config = app.config?.announcement
  if (home && config && shouldShow(config)) {
    announcement.value = config
    announcementVisible.value = true
  }
}, { immediate: true })

useEventListener(window, 'keydown', (event) => {
  if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return
  if (quickVisible.value || announcementVisible.value || (event.target instanceof HTMLElement &&
    (event.target.isContentEditable || event.target.closest('textarea, input, select, [role="dialog"]')))) return
  event.preventDefault()
  search.value?.focus()
})
onMounted(initialize)
onUnmounted(cleanup)
</script>

<style scoped>
.terra-page { padding-top: 72px; min-height: 80vh; }
.tools, .categories, .search, .modes { display: flex; align-items: center; }
.tools { justify-content: space-between; gap: 16px; margin-block: 34px 25px; }
.categories {
  overflow-x: auto;
  scrollbar-width: none;
  gap: clamp(18px, 2vw, 35px);
  white-space: nowrap;
}
.categories button {
  height: 42px;
  font-size: 15px;
  color: var(--ui-text-secondary);
  border-bottom: 2px solid transparent;
  outline-offset: -3px;
}
.categories button:hover, .categories button[aria-pressed=true] { color: var(--ui-text-primary); }
.categories button[aria-pressed=true] { font-weight: 650; border-color: currentColor; }
.search, .modes {
  height: 39px;
  border: 1px solid var(--ui-border);
  color: var(--ui-text-muted);
  border-radius: 9px;
}
.search { padding: 0 11px; gap: 9px; width: clamp(190px, 17vw, 270px); }
.search:focus-within { border-color: currentColor; }
.modes { padding: 3px; gap: 2px; }
.modes button { display: grid; place-items: center; width: 32px; height: 30px; border-radius: 6px; }
.modes button[aria-pressed=true] { color: var(--ui-text-primary); background: var(--ui-bg-muted); }
.shelf-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 34px clamp(16px, 1.65vw, 28px);
}
@media (max-width: 1100px) {
  .shelf-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}
@media (max-width: 1023px) {
  .terra-page { padding-top: 62px; }
}
@media (max-width: 840px) {
  .tools { flex-direction: column-reverse; align-items: stretch; gap: 10px; margin-block: 22px 16px; }
  .categories { gap: 3.6vw; }
  .categories button { font-size: 13px; }
  .search { flex: 1; min-width: 0; }
  .shelf-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 14px; }
}
@media (max-width: 359px) {
  .categories { gap: 9px; }
  .categories button { font-size: 12px; }
}
</style>
