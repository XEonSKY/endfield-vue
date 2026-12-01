/**
 * 组件库入口：按需导出全部组件，并提供全局注册插件。
 * @description 本文件由 scripts/generate-index.mjs 生成，新增组件后运行 bun run gen:index。
 */
import type { App, Component, Plugin } from "vue";

import { EfAccordion, EfAccordionItem } from "./components/accordion";
import { EfAlert } from "./components/alert";
import { EfAvatar, EfAvatarSwitcher, EfAvatarSwitcherItem } from "./components/avatar";
import { EfBackToTop } from "./components/back-to-top";
import { EfBadge } from "./components/badge";
import { EfBracketTitle } from "./components/bracket-title";
import { EfBreadcrumb, EfBreadcrumbItem } from "./components/breadcrumb";
import { EfButton } from "./components/button";
import { EfButtonGroup } from "./components/button-group";
import { EfCalendar } from "./components/calendar";
import { EfCarousel, EfCarouselSlide } from "./components/carousel";
import { EfCheckbox } from "./components/checkbox";
import { EfFilterChip, EfResourceChip } from "./components/chip";
import { EfCombobox } from "./components/combobox";
import { EfCompletionBanner } from "./components/completion-banner";
import { EfConfigProvider } from "./components/config-provider";
import { EfContextMenu } from "./components/context-menu";
import { EfCornerBrackets } from "./components/corner-brackets";
import { EfCountdown } from "./components/countdown";
import { EfDashIndicator } from "./components/dash-indicator";
import { EfDataRow, EfDataRowList } from "./components/data-row";
import { EfDatePicker, EfDateRangePicker } from "./components/date-picker";
import { EfDialog, EfDialogClose } from "./components/dialog";
import { EfDrawer } from "./components/drawer";
import { EfDropdownMenu, EfDropdownMenuCheckboxItem, EfDropdownMenuGroup, EfDropdownMenuItem, EfDropdownMenuRadioGroup, EfDropdownMenuRadioItem, EfDropdownMenuSeparator, EfDropdownMenuSub } from "./components/dropdown-menu";
import { EfEmptyState } from "./components/empty-state";
import { EfField } from "./components/field";
import { EfFileItem, EfFileUpload } from "./components/file-upload";
import { EfFlyoutBar, EfFlyoutBarItem } from "./components/flyout-bar";
import { EfGhostText } from "./components/ghost-text";
import { EfHatch } from "./components/hatch";
import { EfHazardStripe } from "./components/hazard-stripe";
import { EfHoverCard } from "./components/hover-card";
import { EfIconButton } from "./components/icon-button";
import { EfImageViewer, EfImageViewerItem } from "./components/image-viewer";
import { EfInput } from "./components/input";
import { EfItemGrid, EfItemSlot } from "./components/item-slot";
import { EfKbd } from "./components/kbd";
import { EfList, EfListRow } from "./components/list";
import { EfLoader } from "./components/loader";
import { EfMarquee } from "./components/marquee";
import { EfMediaCard } from "./components/media-card";
import { EfNavAction } from "./components/nav-action";
import { EfNavMenu, EfNavMenuItem } from "./components/nav-menu";
import { EfNavigator } from "./components/navigator";
import { EfOtpInput } from "./components/otp-input";
import { EfPageHeader, EfPageHeaderBack } from "./components/page-header";
import { EfPagination } from "./components/pagination";
import { EfPanel, EfPanelBody, EfPanelHeader, EfPanelRow, EfPanelRows } from "./components/panel";
import { EfPlayButton, EfPlayMark } from "./components/play-button";
import { EfPopover, EfPopoverClose } from "./components/popover";
import { EfProgress, EfProgressRing } from "./components/progress";
import { EfRadio, EfRadioGroup } from "./components/radio";
import { EfRecIndicator } from "./components/rec-indicator";
import { EfRegistrationStrip } from "./components/registration-strip";
import { EfRollingNumber } from "./components/rolling-number";
import { EfSchedule, EfScheduleItem, EfScheduleTrack } from "./components/schedule";
import { EfScrollArea } from "./components/scroll-area";
import { EfScrollHint } from "./components/scroll-hint";
import { EfSectionTitle } from "./components/section-title";
import { EfSegment, EfSegmentedControl } from "./components/segmented-control";
import { EfSelect, EfSelectGroup, EfSelectItem, EfSelectSeparator } from "./components/select";
import { EfSideRail, EfSideRailGroup, EfSideRailItem, EfSideRailSub, EfSideRailSubItem } from "./components/side-rail";
import { EfSkeleton } from "./components/skeleton";
import { EfSlider } from "./components/slider";
import { EfSparkline } from "./components/sparkline";
import { EfSpinner } from "./components/spinner";
import { EfSplashScreen } from "./components/splash-screen";
import { EfStat } from "./components/stat";
import { EfStepper } from "./components/stepper";
import { EfStep, EfSteps } from "./components/steps";
import { EfSwitch } from "./components/switch";
import { EfTable, EfTableBody, EfTableCell, EfTableExpander, EfTableHead, EfTableHeaderCell, EfTableRow } from "./components/table";
import { EfTab, EfTabList, EfTabPanel, EfTabs } from "./components/tabs";
import { EfTag, EfTagPair } from "./components/tag";
import { EfTagInput } from "./components/tag-input";
import { EfTerm } from "./components/term";
import { EfTextarea } from "./components/textarea";
import { EfTexture } from "./components/texture";
import { EfTickRing } from "./components/tick-ring";
import { EfTimeline, EfTimelineItem } from "./components/timeline";
import { EfToastProvider } from "./components/toast";
import { EfToc, EfTocItem } from "./components/toc";
import { EfToolbar, EfToolbarButton, EfToolbarGroup, EfToolbarSeparator, EfToolbarToggle, EfToolbarToggleGroup } from "./components/toolbar";
import { EfTooltip, EfTooltipProvider } from "./components/tooltip";
import { EfTopBar } from "./components/top-bar";
import { EfViewfinder } from "./components/viewfinder";

export * from "./components/accordion";
export * from "./components/alert";
export * from "./components/avatar";
export * from "./components/back-to-top";
export * from "./components/badge";
export * from "./components/bracket-title";
export * from "./components/breadcrumb";
export * from "./components/button";
export * from "./components/button-group";
export * from "./components/calendar";
export * from "./components/carousel";
export * from "./components/checkbox";
export * from "./components/chip";
export * from "./components/combobox";
export * from "./components/completion-banner";
export * from "./components/config-provider";
export * from "./components/context-menu";
export * from "./components/corner-brackets";
export * from "./components/countdown";
export * from "./components/dash-indicator";
export * from "./components/data-row";
export * from "./components/date-picker";
export * from "./components/dialog";
export * from "./components/drawer";
export * from "./components/dropdown-menu";
export * from "./components/empty-state";
export * from "./components/field";
export * from "./components/file-upload";
export * from "./components/flyout-bar";
export * from "./components/ghost-text";
export * from "./components/hatch";
export * from "./components/hazard-stripe";
export * from "./components/hover-card";
export * from "./components/icon-button";
export * from "./components/image-viewer";
export * from "./components/input";
export * from "./components/item-slot";
export * from "./components/kbd";
export * from "./components/list";
export * from "./components/loader";
export * from "./components/marquee";
export * from "./components/media-card";
export * from "./components/nav-action";
export * from "./components/nav-menu";
export * from "./components/navigator";
export * from "./components/otp-input";
export * from "./components/page-header";
export * from "./components/pagination";
export * from "./components/panel";
export * from "./components/play-button";
export * from "./components/popover";
export * from "./components/progress";
export * from "./components/radio";
export * from "./components/rec-indicator";
export * from "./components/registration-strip";
export * from "./components/rolling-number";
export * from "./components/schedule";
export * from "./components/scroll-area";
export * from "./components/scroll-hint";
export * from "./components/section-title";
export * from "./components/segmented-control";
export * from "./components/select";
export * from "./components/side-rail";
export * from "./components/skeleton";
export * from "./components/slider";
export * from "./components/sparkline";
export * from "./components/spinner";
export * from "./components/splash-screen";
export * from "./components/stat";
export * from "./components/stepper";
export * from "./components/steps";
export * from "./components/switch";
export * from "./components/table";
export * from "./components/tabs";
export * from "./components/tag";
export * from "./components/tag-input";
export * from "./components/term";
export * from "./components/textarea";
export * from "./components/texture";
export * from "./components/tick-ring";
export * from "./components/timeline";
export * from "./components/toast";
export * from "./components/toc";
export * from "./components/toolbar";
export * from "./components/tooltip";
export * from "./components/top-bar";
export * from "./components/viewfinder";

export * from "./icons";
export { useTheme, useFloating, useFocusTrap } from "./composables";
export type { Theme, ThemePreference, UseFloatingOptions } from "./composables";

/** 全局注册时使用的组件前缀 */
export const EF_PREFIX = "Ef";

/**
 * 组件名到实现的映射。
 * @description 不使用 SFC 的 name（script setup 下可能为空），
 * 直接以导出名为准，保证 <EfButton> 与 <ef-button> 都能解析。
 */
const components: Record<string, Component> = {
    EfAccordion: EfAccordion,
    EfAccordionItem: EfAccordionItem,
    EfAlert: EfAlert,
    EfAvatar: EfAvatar,
    EfAvatarSwitcher: EfAvatarSwitcher,
    EfAvatarSwitcherItem: EfAvatarSwitcherItem,
    EfBackToTop: EfBackToTop,
    EfBadge: EfBadge,
    EfBracketTitle: EfBracketTitle,
    EfBreadcrumb: EfBreadcrumb,
    EfBreadcrumbItem: EfBreadcrumbItem,
    EfButton: EfButton,
    EfButtonGroup: EfButtonGroup,
    EfCalendar: EfCalendar,
    EfCarousel: EfCarousel,
    EfCarouselSlide: EfCarouselSlide,
    EfCheckbox: EfCheckbox,
    EfFilterChip: EfFilterChip,
    EfResourceChip: EfResourceChip,
    EfCombobox: EfCombobox,
    EfCompletionBanner: EfCompletionBanner,
    EfConfigProvider: EfConfigProvider,
    EfContextMenu: EfContextMenu,
    EfCornerBrackets: EfCornerBrackets,
    EfCountdown: EfCountdown,
    EfDashIndicator: EfDashIndicator,
    EfDataRow: EfDataRow,
    EfDataRowList: EfDataRowList,
    EfDatePicker: EfDatePicker,
    EfDateRangePicker: EfDateRangePicker,
    EfDialog: EfDialog,
    EfDialogClose: EfDialogClose,
    EfDrawer: EfDrawer,
    EfDropdownMenu: EfDropdownMenu,
    EfDropdownMenuCheckboxItem: EfDropdownMenuCheckboxItem,
    EfDropdownMenuGroup: EfDropdownMenuGroup,
    EfDropdownMenuItem: EfDropdownMenuItem,
    EfDropdownMenuRadioGroup: EfDropdownMenuRadioGroup,
    EfDropdownMenuRadioItem: EfDropdownMenuRadioItem,
    EfDropdownMenuSeparator: EfDropdownMenuSeparator,
    EfDropdownMenuSub: EfDropdownMenuSub,
    EfEmptyState: EfEmptyState,
    EfField: EfField,
    EfFileItem: EfFileItem,
    EfFileUpload: EfFileUpload,
    EfFlyoutBar: EfFlyoutBar,
    EfFlyoutBarItem: EfFlyoutBarItem,
    EfGhostText: EfGhostText,
    EfHatch: EfHatch,
    EfHazardStripe: EfHazardStripe,
    EfHoverCard: EfHoverCard,
    EfIconButton: EfIconButton,
    EfImageViewer: EfImageViewer,
    EfImageViewerItem: EfImageViewerItem,
    EfInput: EfInput,
    EfItemGrid: EfItemGrid,
    EfItemSlot: EfItemSlot,
    EfKbd: EfKbd,
    EfList: EfList,
    EfListRow: EfListRow,
    EfLoader: EfLoader,
    EfMarquee: EfMarquee,
    EfMediaCard: EfMediaCard,
    EfNavAction: EfNavAction,
    EfNavMenu: EfNavMenu,
    EfNavMenuItem: EfNavMenuItem,
    EfNavigator: EfNavigator,
    EfOtpInput: EfOtpInput,
    EfPageHeader: EfPageHeader,
    EfPageHeaderBack: EfPageHeaderBack,
    EfPagination: EfPagination,
    EfPanel: EfPanel,
    EfPanelBody: EfPanelBody,
    EfPanelHeader: EfPanelHeader,
    EfPanelRow: EfPanelRow,
    EfPanelRows: EfPanelRows,
    EfPlayButton: EfPlayButton,
    EfPlayMark: EfPlayMark,
    EfPopover: EfPopover,
    EfPopoverClose: EfPopoverClose,
    EfProgress: EfProgress,
    EfProgressRing: EfProgressRing,
    EfRadio: EfRadio,
    EfRadioGroup: EfRadioGroup,
    EfRecIndicator: EfRecIndicator,
    EfRegistrationStrip: EfRegistrationStrip,
    EfRollingNumber: EfRollingNumber,
    EfSchedule: EfSchedule,
    EfScheduleItem: EfScheduleItem,
    EfScheduleTrack: EfScheduleTrack,
    EfScrollArea: EfScrollArea,
    EfScrollHint: EfScrollHint,
    EfSectionTitle: EfSectionTitle,
    EfSegment: EfSegment,
    EfSegmentedControl: EfSegmentedControl,
    EfSelect: EfSelect,
    EfSelectGroup: EfSelectGroup,
    EfSelectItem: EfSelectItem,
    EfSelectSeparator: EfSelectSeparator,
    EfSideRail: EfSideRail,
    EfSideRailGroup: EfSideRailGroup,
    EfSideRailItem: EfSideRailItem,
    EfSideRailSub: EfSideRailSub,
    EfSideRailSubItem: EfSideRailSubItem,
    EfSkeleton: EfSkeleton,
    EfSlider: EfSlider,
    EfSparkline: EfSparkline,
    EfSpinner: EfSpinner,
    EfSplashScreen: EfSplashScreen,
    EfStat: EfStat,
    EfStepper: EfStepper,
    EfStep: EfStep,
    EfSteps: EfSteps,
    EfSwitch: EfSwitch,
    EfTable: EfTable,
    EfTableBody: EfTableBody,
    EfTableCell: EfTableCell,
    EfTableExpander: EfTableExpander,
    EfTableHead: EfTableHead,
    EfTableHeaderCell: EfTableHeaderCell,
    EfTableRow: EfTableRow,
    EfTab: EfTab,
    EfTabList: EfTabList,
    EfTabPanel: EfTabPanel,
    EfTabs: EfTabs,
    EfTag: EfTag,
    EfTagPair: EfTagPair,
    EfTagInput: EfTagInput,
    EfTerm: EfTerm,
    EfTextarea: EfTextarea,
    EfTexture: EfTexture,
    EfTickRing: EfTickRing,
    EfTimeline: EfTimeline,
    EfTimelineItem: EfTimelineItem,
    EfToastProvider: EfToastProvider,
    EfToc: EfToc,
    EfTocItem: EfTocItem,
    EfToolbar: EfToolbar,
    EfToolbarButton: EfToolbarButton,
    EfToolbarGroup: EfToolbarGroup,
    EfToolbarSeparator: EfToolbarSeparator,
    EfToolbarToggle: EfToolbarToggle,
    EfToolbarToggleGroup: EfToolbarToggleGroup,
    EfTooltip: EfTooltip,
    EfTooltipProvider: EfTooltipProvider,
    EfTopBar: EfTopBar,
    EfViewfinder: EfViewfinder
};

/**
 * 注册全部组件。
 * @description app.use(EndfieldUI) 后可直接写 <ef-button>；也能按需单独 import。
 */
export const EndfieldUI: Plugin = {
    install(app: App) {
        for (const [name, component] of Object.entries(components)) {
            app.component(name, component);
        }
    }
};

export default EndfieldUI;
