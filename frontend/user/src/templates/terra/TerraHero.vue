<template>
  <section class="terra-hero" :class="{ panorama: !heroBanner }" @touchstart.passive="onBannerTouchStart" @touchend.passive="onBannerTouchEnd">
    <div aria-hidden="true" class="scene">
      <template v-if="!heroImage || heroImage === broken">
        <div class="far"></div>
        <div class="peak"></div>
        <div v-if="!heroBanner" class="peak west"></div>
        <div class="mist"></div>
        <div class="near"></div>
        <svg class="flock" viewBox="0 0 120 55" fill="currentColor">
          <path d="M1 7Q6 6 9 10Q14 5 19 7Q12 8 9 12Q6 9 1 7M38 26q4 0 6 3 3-3 6-2-4 0-6 3-3-3-6-4M58 12q4 0 7 2 3-4 7-4-4 1-7 6-3-3-7-4M91 31q2 0 4 2 2-2 5-2-3 1-5 3-2-2-4-3M102 43q3-1 6 1 2-3 5-3-3 1-5 5-2-2-6-3"/>
        </svg>
      </template>
      <img v-else :src="heroImage" alt="" @error="broken = heroImage" />
    </div>
    <div class="terra-wrap intro">
      <h1 v-if="bannerTitle" class="line-clamp-2">{{ bannerTitle }}</h1>
      <p v-if="bannerSubtitle" class="line-clamp-2">{{ bannerSubtitle }}</p>
      <div class="flex flex-wrap items-center gap-5 text-sm" :class="{ 'mt-6': bannerTitle || bannerSubtitle }">
        <button type="button" class="flex items-center gap-3 rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground hover:bg-primary-hover" @click="$emit('shop')">
          {{ t('terra.shop') }} <ArrowDown class="size-4" aria-hidden="true" />
        </button>
        <button v-if="heroLink" type="button" class="flex items-center gap-1" @click="goToHeroLink">
          {{ heroPrimaryButtonText }} <ArrowUpRight class="size-4" aria-hidden="true" />
        </button>
      </div>
      <div v-if="bannerCount > 1" class="absolute bottom-2 flex gap-1.5">
        <button v-for="(_, i) in banners" :key="i" type="button" class="py-3"
          :aria-label="t('common.switchBanner', { n: i + 1 })" :aria-current="i === currentBannerIndex" @click="selectHeroBanner(i)">
          <span class="block h-1 w-6 rounded-full bg-foreground" :class="{ 'opacity-25': i !== currentBannerIndex }"></span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { ArrowDown, ArrowUpRight } from 'lucide-vue-next'
import { useI18n } from 'vue-i18n'
import { useBannerCarousel } from '../../composables/useBannerCarousel'
import { useLocalized } from '../../composables/useProduct'

defineEmits<{ shop: [] }>()
const { t } = useI18n()
const { getLocalizedText } = useLocalized()
const {
  banners, bannerCount, heroBanner, heroImage, heroLink, heroPrimaryButtonText, currentBannerIndex,
  loadBanners, selectHeroBanner, goToHeroLink, onBannerTouchStart, onBannerTouchEnd, stopHeroAutoPlay,
} = useBannerCarousel()
const broken = ref('')
const bannerTitle = computed(() => getLocalizedText(heroBanner.value?.title))
const bannerSubtitle = computed(() => getLocalizedText(heroBanner.value?.subtitle))
let disposed = false
onMounted(async () => {
  await loadBanners()
  if (disposed) stopHeroAutoPlay()
})
onUnmounted(() => {
  disposed = true
  stopHeroAutoPlay()
})
</script>

<style scoped>
.terra-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  --fog: .6;
}
.terra-hero::after {
  content: '';
  position: absolute;
  z-index: -1;
  inset: 52% 0 0;
  pointer-events: none;
  background: var(--ui-bg-page);
  mask-image: linear-gradient(transparent, #0001 18%, #0008 53%, #000e 82%, #000 99%);
}
.dark .terra-hero {
  background: linear-gradient(156deg, #202631 21%, #303946 77%, #535f6f);
  --fog: .22;
}
.scene {
  position: absolute;
  z-index: -1;
  pointer-events: none;
  inset: 0 0 0 9%;
  mask-image: linear-gradient(110deg, transparent 25%, #0002 36%, #000 59%);
}
.scene div {
  position: absolute;
  inset: -10% 0 -16%;
  background: var(--day) 78% bottom / 100% 100% no-repeat;
}
.dark .scene div { background-image: var(--night); }
.far {
  --day: url('./assets/ridge-far.webp');
  --night: url('./assets/ridge-night-far.webp');
}
.peak {
  --day: url('./assets/ridge-peak.webp');
  --night: url('./assets/ridge-night-peak.webp');
}
.near {
  --day: url('./assets/ridge-near.webp');
  --night: url('./assets/ridge-night-near.webp');
}
.scene .mist {
  inset: 30% -4% -10% 6%;
  --day: url('./assets/ridge-mist.webp');
  --night: var(--day);
  opacity: var(--fog);
}
.scene img { width: 100%; height: 100%; object-fit: cover; }
.flock { position: absolute; width: 9%; left: 50%; top: 12%; opacity: .72; }
.dark .flock { opacity: .35; color: #111416; }
@media (prefers-reduced-motion: no-preference) {
  .mist { animation: drift 22s ease-in-out -11s infinite alternate; }
  @keyframes drift {
    from { transform: translate(-12%, 8%); }
    to { transform: translate(15%, -9%); }
  }
}
.intro {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  min-height: clamp(306px, 23vw, 366px);
  padding-block: 48px 36px;
}
h1 {
  margin: 19px 0 14px;
  font-size: clamp(38px, 4.45vw, 72px);
  font-weight: 700;
  letter-spacing: -.046em;
  line-height: 1.17;
  max-width: 59%;
  overflow-wrap: anywhere;
}
.intro p { color: var(--ui-text-secondary); max-width: 48%; font-size: clamp(15px, 1.12vw, 18px); }
@media (max-width: 740px) {
  .terra-hero::after { inset-block-start: 66%; }
  .intro { min-height: clamp(284px, 76vw, 334px); justify-content: start; padding-block: 32px 74px; }
  h1 { font-size: clamp(26px, 8.4vw, 44px); margin: 14px 0 10px; max-width: 100%; }
  .intro p { max-width: 100%; font-size: 13px; }
  .scene { inset: 18% -5% 0 -42%; mask-image: linear-gradient(164deg, transparent 29%, #0001 43%, #000 66%); }
  .scene div { inset: 2% 0 -4%; }
  .flock { top: 52%; left: 77%; width: 12%; }
}

/* 无轮播时，选购入口落在两侧山脊之间的留白处。 */
.panorama .intro {
  min-height: clamp(196px, 16vw, 288px);
  padding-block: 0 18px;
  align-items: center;
  justify-content: flex-end;
}
.panorama .scene { inset: 0; mask-image: none; }
.panorama .scene div { inset: -18% 0 -35%; }
.panorama .scene .west {
  inset: 1% 32% -44% 0;
  transform: scaleX(-1);
  opacity: .72;
  mask-image: linear-gradient(to right, transparent 23%, #000 80%);
}
.panorama .scene .mist { inset: 14% 0 -28%; }
.panorama .flock { left: 43%; top: 24%; width: clamp(74px, 7vw, 120px); }
.panorama::after { inset-block-start: 48%; }
@media (max-width: 740px) {
  .panorama .scene div { inset: -5% -7% -2% -24%; }
  .panorama .scene .west { inset: 16% -10% -12% -8%; }
  .panorama .flock { top: 18%; left: 36%; }
}
</style>
