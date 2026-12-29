<template>
  <div class="terra flex min-h-screen flex-col">
    <header class="terra-header">
      <Navbar>
        <template #fallback-logo><Store class="size-7 shrink-0" :stroke-width="2" aria-hidden="true" /></template>
      </Navbar>
    </header>
    <main class="flex-1 pb-14 lg:pb-0"><slot /></main>
    <Footer />
    <BackToTop />
    <MobileBottomNav v-if="route.name !== 'product-detail'" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, provide } from 'vue'
import { useRoute } from 'vue-router'
import { Store } from 'lucide-vue-next'
import Navbar from '../../components/Navbar.vue'
import Footer from '../../components/Footer.vue'
import BackToTop from '../../components/BackToTop.vue'
import MobileBottomNav from '../../components/MobileBottomNav.vue'
import { productCoverKey } from '../../components/product/productCover'
import TerraCover from './TerraCover.vue'

const route = useRoute()
provide(productCoverKey, TerraCover)
onMounted(() => document.body.classList.add('terra-tokens'))
onUnmounted(() => document.body.classList.remove('terra-tokens'))
</script>

<style>
@font-face {
  font-family: Terra;
  src: url('./assets/InstrumentSans-Regular.woff') format('woff');
  font-weight: 400 549;
  font-display: swap;
}
@font-face {
  font-family: Terra;
  src: url('./assets/InstrumentSans-Bold.woff') format('woff');
  font-weight: 550 900;
  font-display: swap;
}

body.terra-tokens {
  font-family: Terra, 'PingFang SC', 'Noto Sans SC', 'Microsoft YaHei', sans-serif;
  --ui-bg-page: #fff;
  --ui-bg-elevated: #fff;
  --ui-bg-soft: #f7f7f9;
  --ui-bg-muted: #efefef;
  --ui-text-primary: #0e0e11;
  --ui-text-secondary: #52525b;
  --ui-text-muted: #676d74;
  --ui-text-on-accent: #fff;
  --ui-border: #e7e7ec;
  --ui-border-strong: #d2d2da;
  --ui-accent: #111416;
  --ui-accent-hover: #303639;
  --ui-accent-soft: color-mix(in srgb, var(--ui-accent) 8%, transparent);
  --ui-focus-ring: color-mix(in srgb, var(--ui-accent) 30%, transparent);
  --ui-price-primary: var(--ui-text-primary);
  --ui-radius-md: 9px;
  --ui-radius-lg: 14px;
  --ui-radius-xl: 18px;
  --terra-gutter: clamp(20px, 6vw, 100px);
}
.dark body.terra-tokens {
  --ui-bg-page: #1b2028;
  --ui-bg-elevated: #252c36;
  --ui-bg-soft: #292f39;
  --ui-bg-muted: #313945;
  --ui-text-primary: #f5f7fa;
  --ui-text-secondary: #ced6e1;
  --ui-text-muted: #abb6c5;
  --ui-text-on-accent: #111416;
  --ui-border: #373e48;
  --ui-border-strong: #505b6b;
  --ui-accent: #f5f6f6;
  --ui-accent-hover: #dedfdf;
}
.terra .terra-wrap, .terra-header > nav > .container {
  max-width: 1560px;
  width: 100%;
  margin-inline: auto;
  padding-inline: var(--terra-gutter);
}
.terra-header > nav {
  background: color-mix(in srgb, var(--ui-bg-page) 90%, transparent);
  padding-block: 0;
  box-shadow: none;
}
.terra-header > nav > .container { height: 72px; }
.terra-header .theme-wordmark {
  background: transparent;
  color: var(--ui-text-primary);
  padding: 0;
  border: 0;
  box-shadow: none;
  min-width: 0;
  gap: .6rem;
}
.terra-header .theme-wordmark-text {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -.04em;
}
.terra-header a[href="/cart"] {
  background: var(--ui-accent);
  color: var(--ui-text-on-accent);
  padding: 0 14px;
  height: 36px;
}
.terra-header .theme-wordmark img { max-width: min(25vw, 120px); }
.terra .theme-float { box-shadow: 0 0 0 1px var(--ui-border); }
@media (max-width: 1023px) {
  body.terra-tokens { --terra-gutter: 5vw; }
  .terra-header > nav > .container { height: 62px; }
  .terra-header .theme-wordmark-text { font-size: 18px; }
}
</style>
