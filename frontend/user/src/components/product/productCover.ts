import type { Component, InjectionKey } from 'vue'

// 允许店面模板为详情和快速购买提供统一封面，不让共享组件加载特定模板。
export const productCoverKey: InjectionKey<Component> = Symbol('productCover')
