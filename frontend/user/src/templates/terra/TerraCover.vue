<template>
  <div class="terra-cover" :style="{ color: scene.text, backgroundColor: scene.sky }" aria-hidden="true">
    <img
      v-if="image && image !== failed"
      class="uploaded" :src="image" alt="" loading="lazy" @error="failed = image"
    />
    <canvas v-else ref="canvas" width="768" height="448" />
    <div
      class="mark"
      :class="{ 'over-photo': image && image !== failed, branded: partner?.name || hasLogo, 'has-logo': hasLogo }"
    >
      <i v-if="partner?.builtin" class="partner-logo builtin" />
      <img v-else-if="hasLogo" class="partner-logo" :src="logoUrl" alt="" loading="lazy" @error="failedLogo = logoUrl" />
      <b v-if="partner?.name">{{ partner.name }}</b>
      <span>{{ category || t('terra.uncategorized') }}</span>
    </div>
    <div v-if="!image || image === failed" class="face-title" :class="{ long: Array.from(title).length > 8 }">{{ title }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useElementVisibility } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { useAppStore } from '../../stores/app'
import { getImageUrl } from '../../utils/image'
import { landscape } from './landscape'
import { resolvePartner } from './partner'

const props = defineProps<{
  productId: string | number
  categoryId?: string | number
  category?: string
  title: string
  image?: string
}>()
const { t } = useI18n()
const app = useAppStore()
const partner = computed(() => resolvePartner(app.config?.terra_partner, props.categoryId, t('terra.partner')))
const logoUrl = computed(() => getImageUrl(partner.value?.logo))
const failedLogo = ref('')
const hasLogo = computed(() => partner.value?.builtin || (!!logoUrl.value && logoUrl.value !== failedLogo.value))
const failed = ref('')
const canvas = ref<HTMLCanvasElement>()
const visible = useElementVisibility(canvas, { rootMargin: '200px' })
const scene = computed(() => landscape(props.productId))
let rendered: HTMLCanvasElement | undefined
watch([canvas, scene, visible], ([el, current, inView], [, previous]) => {
  if (current !== previous) rendered = undefined
  if (el && inView && el !== rendered) {
    current.draw(el)
    rendered = el
  }
}, { flush: 'post' })
</script>

<style scoped>
.terra-cover {
  container-type: inline-size;
  position: relative;
  overflow: hidden;
  isolation: isolate;
  aspect-ratio: 12 / 7;
}
.terra-cover canvas, .uploaded {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  object-fit: cover;
  z-index: -1;
}
.mark {
  position: absolute;
  top: 10%;
  left: 6.5%;
  display: flex;
  align-items: center;
  gap: .33em;
  max-width: 88%;
  font-size: max(10px, 5.1cqw);
  letter-spacing: -.025em;
  line-height: 1.25;
  white-space: nowrap;
}
.partner-logo {
  flex: none;
  width: 1.25em;
  height: 1.25em;
  object-fit: contain;
}
.partner-logo.builtin {
  background-color: currentColor;
  mask: url('./assets/stable-ai.svg') center / contain no-repeat;
}
.mark b, .mark span {
  overflow: hidden;
  text-overflow: ellipsis;
}
.mark b { max-width: 54cqw; }
.mark span {
  font-size: max(10px, 4.35cqw);
  font-weight: 600;
  letter-spacing: .01em;
}
.branded span {
  border-left: 1px solid color-mix(in srgb, currentColor 38%, transparent);
  margin-left: .3em;
  padding-left: .65em;
}
.over-photo {
  color: #111416;
  top: 6%;
  left: 4%;
  background: rgb(255 255 255 / 92%);
  padding: .3em .58em;
  border-radius: .42em;
}
.face-title {
  position: absolute;
  top: 28%;
  left: 6.5%;
  width: 77%;
  font-size: 10.5cqw;
  font-weight: 700;
  letter-spacing: -.035em;
  line-height: 1.14;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  overflow-wrap: anywhere;
}
.face-title.long { font-size: 6.6cqw; line-height: 1.28; }
@container (max-width: 160px) {
  .has-logo b { display: none; }
  .mark, .mark span { font-size: min(10px, 9cqw); }
  .has-logo span { border: 0; padding: 0; margin: 0; }
  .face-title { top: 34%; }
  .face-title.long { font-size: 8cqw; }
}
</style>
