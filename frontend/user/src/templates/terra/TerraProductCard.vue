<template>
  <article class="item" :class="{ row }">
    <TerraCover
      :product-id="product.id" :title="title" :category="category" :category-id="product.category_id"
      :image="getFirstImageUrl(product.images)" class="cover rounded-lg"
    />
    <div class="info min-w-0">
      <h2 class="line-clamp-2 font-semibold tracking-tight">
        <RouterLink :to="{ name: 'product-detail', params: { slug: product.slug } }" class="title">{{ title }}</RouterLink>
      </h2>
      <p class="mt-1 line-clamp-1 text-xs text-muted-foreground sm:text-[13px]">
        <span v-if="soldOut || product.stock_status === 'low_stock'" :class="soldOut ? 'text-destructive' : 'text-warning'">
          {{ getStockStatusLabel(product) }}
        </span>
        <template v-else>{{ getLocalizedText(product.description) || getFulfillmentTypeLabel(product.fulfillment_type) }}</template>
      </p>
    </div>
    <div class="buy flex items-center justify-between gap-2">
      <div class="min-w-0">
        <strong class="price" :aria-label="t('products.priceAria', { price: formatPrice(price) })">
          <small v-if="siteCurrency === 'CNY'">¥</small>{{ formatPrice(price, '') }}
          <small v-if="siteCurrency !== 'CNY'">{{ siteCurrency }}</small>
        </strong>
        <span v-if="deal" class="ml-1.5 inline-block text-xs text-muted-foreground">{{ deal }}</span>
      </div>
      <button
        type="button" class="quick" :disabled="soldOut"
        :aria-label="(soldOut ? t('quickBuy.soldOut') : t('products.quickBuyAria')) + ' · ' + title"
        :title="soldOut ? t('quickBuy.soldOut') : t('products.quickBuyAria')"
        @click="$emit('buy')"
      >
        <Plus class="size-4" aria-hidden="true" />
      </button>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Plus } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { getFirstImageUrl } from '../../utils/image'
import { useLocalized, useProductLabels } from '../../composables/useProduct'
import TerraCover from './TerraCover.vue'

const props = defineProps<{ product: any; category: string; row: boolean }>()
defineEmits<{ buy: [] }>()
const { t } = useI18n()
const { getLocalizedText, siteCurrency, formatPrice } = useLocalized()
const {
  getCardExclusivePrice, getFulfillmentTypeLabel, getStockStatusLabel, isSoldOut,
  hasPromotionPrice, getPromotionPriceAmount, hasWholesalePrices, hasPromotionRules,
} = useProductLabels()

const title = computed(() => getLocalizedText(props.product.title))
const soldOut = computed(() => isSoldOut(props.product))
const exclusive = computed(() => getCardExclusivePrice(props.product))
const price = computed(() => exclusive.value ?? (hasPromotionPrice(props.product)
  ? getPromotionPriceAmount(props.product)
  : props.product.price_amount))
const deal = computed(() => {
  if (exclusive.value !== null) return t('products.memberPriceTag')
  if (hasPromotionPrice(props.product)) return t('products.promotionTag')
  if (hasWholesalePrices(props.product)) return t('products.wholesaleTag')
  if (hasPromotionRules(props.product)) return t('products.promotionBadge')
  return ''
})
</script>

<style scoped>
.item {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 13px;
  font-size: clamp(15px, 1.15vw, 18px);
}
.title { overflow-wrap: anywhere; }
.title::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.title:focus-visible::after { outline: 2px solid; outline-offset: 4px; border-radius: 12px; }
.buy { margin-top: auto; }
.price { font-size: 21px; letter-spacing: -.035em; line-height: 1.2; overflow-wrap: anywhere; }
.price small { font-size: .68em; margin-inline-end: .2em; vertical-align: 1px; }
.price small:last-child { margin-inline: .24em 0; }
.quick {
  position: relative;
  z-index: 2;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--ui-border-strong);
  border-radius: 50%;
  transition: background .17s, color .17s;
}
.quick:hover:not(:disabled) { background: var(--ui-accent); color: var(--ui-text-on-accent); }
.quick:disabled { cursor: not-allowed; opacity: .4; }
.row {
  display: grid;
  grid-template-columns: min(22%, 154px) 1fr minmax(18%, auto);
  align-items: center;
  gap: 20px;
  padding-block: 17px;
  border-bottom: 1px solid var(--ui-border);
}
.row .buy { margin-top: 0; }
@media (max-width: 640px) {
  .item { gap: 9px; font-size: 14px; }
  .cover { border-radius: 9px; }
  .quick { width: 31px; height: 31px; }
  .quick::after { content: ''; position: absolute; inset: -6px; }
  .price { font-size: 18px; }
  .row { grid-template-columns: 25% 1fr 25%; }
  .row .buy { flex-direction: column; align-items: end; text-align: right; }
  .row .price { font-size: 15px; }
}
</style>
