import EfTabs from "./EfTabs.vue";
import EfTabList from "./EfTabList.vue";
import EfTab from "./EfTab.vue";
import EfTabPanel from "./EfTabPanel.vue";

export { default as EfTabs } from "./EfTabs.vue";
export { default as EfTabList } from "./EfTabList.vue";
export { default as EfTab } from "./EfTab.vue";
export { default as EfTabPanel } from "./EfTabPanel.vue";
export type { TabsSize, TabsVariant } from "./types";

/** EfTabs 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TabsProps = InstanceType<typeof EfTabs>["$props"];

/** EfTabList 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TabListProps = InstanceType<typeof EfTabList>["$props"];

/** EfTab 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TabProps = InstanceType<typeof EfTab>["$props"];

/** EfTabPanel 的 props 类型；由组件实例推导，避免与 SFC 内的定义漂移 */
export type TabPanelProps = InstanceType<typeof EfTabPanel>["$props"];
