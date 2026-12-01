import EfSplashScreen from "./EfSplashScreen.vue";

export { default as EfSplashScreen } from "./EfSplashScreen.vue";

/** EfSplashScreen 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type SplashScreenProps = InstanceType<typeof EfSplashScreen>["$props"];
