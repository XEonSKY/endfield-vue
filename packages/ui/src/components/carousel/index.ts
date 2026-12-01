import EfCarousel from "./EfCarousel.vue";
import EfCarouselSlide from "./EfCarouselSlide.vue";

export { default as EfCarousel } from "./EfCarousel.vue";
export { default as EfCarouselSlide } from "./EfCarouselSlide.vue";
export type { CarouselRatio } from "./types";

/** EfCarousel 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CarouselProps = InstanceType<typeof EfCarousel>["$props"];

/** EfCarouselSlide 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type CarouselSlideProps = InstanceType<typeof EfCarouselSlide>["$props"];
