<script setup lang="ts">
import { computed } from "vue";
import type { TextureVariant } from "./types";

defineOptions({ name: "EfTexture" });

/**
 * 铺在内容之下的一层底纹。对应 endfield-ui 的 Texture。
 * @description 纯装饰，默认铺满最近的定位祖先：父容器要自己写 position: relative，
 * 需要裁切时再加 overflow: clip。一个视口选一种；文字下面垫一层实色。
 */
const props = withDefaults(defineProps<{
    /** dots | grid | contour */
    variant?: TextureVariant;
}>(), {
    variant: "dots"
});

const VARIANT_CLASS: Record<TextureVariant, string> = {
    dots: "ef-dot-grid",
    grid: "ef-blueprint-grid",
    contour: "ef-contour"
};

const classes = computed(() => [
    "ef-texture",
    VARIANT_CLASS[props.variant],
    "ef-texture--" + props.variant
]);
</script>

<template>
    <div
        :class="classes"
        :data-variant="variant"
        aria-hidden="true"
    />
</template>

<style scoped>
.ef-texture {
    position: absolute;
    inset: 0;
    pointer-events: none;
    user-select: none;
}

/*
 * 等高线走遮罩：曲线是 mask-image，颜色由背景色给，这样才能跟着主题变。
 * 这张图是本库自己生成的六圈闭合曲线（圆心逐圈偏移、半径带谐波扰动，
 * 所以圈距不均匀、一侧贴近），右下角浓、向左上淡出。
 */
.ef-texture--contour {
    --contour-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 480' fill='none'%3E%3Cdefs%3E%3CradialGradient id='f' gradientUnits='userSpaceOnUse' cx='470' cy='455' r='470'%3E%3Cstop offset='.35' stop-color='%23000'/%3E%3Cstop offset='1' stop-color='%23000' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cpath stroke='url(%23f)' stroke-width='1.1' vector-effect='non-scaling-stroke' d='M514 458C514 464 511 472 507 477C503 483 497 488 491 491C485 494 477 493 470 493C463 493 455 494 448 492C442 489 435 483 432 478C429 472 429 464 430 458C430 452 431 445 434 439C437 434 443 429 449 425C455 422 463 418 470 418C477 418 485 423 490 426C496 430 501 435 505 440C508 445 513 452 514 458ZM555 450C555 464 550 480 542 491C534 501 518 509 505 515C492 520 479 524 464 526C449 528 428 532 415 526C403 520 396 501 390 488C384 476 379 463 379 450C379 437 383 423 390 411C396 399 405 385 417 377C430 370 450 366 464 368C478 369 490 382 503 389C516 396 534 399 542 409C551 419 555 436 555 450ZM608 442C606 464 597 490 583 507C569 524 544 531 524 544C503 557 482 584 458 586C434 589 402 574 382 560C363 546 351 523 340 503C329 484 317 463 316 442C314 421 319 396 330 375C340 354 356 325 378 317C399 308 433 321 458 323C483 326 506 324 528 332C551 340 579 354 593 372C606 390 609 420 608 442ZM669 430C665 461 632 487 614 515C596 544 587 579 560 601C532 622 485 647 450 644C415 642 380 605 350 585C321 565 289 549 271 523C253 497 246 463 241 430C237 397 226 350 243 323C261 295 311 278 346 267C380 257 414 262 450 259C486 257 532 240 564 252C596 264 624 301 641 331C659 360 674 399 669 430ZM707 416C703 459 694 496 677 539C661 583 648 657 609 679C569 700 491 677 440 669C389 661 342 653 302 632C261 610 227 578 197 542C167 506 127 460 123 416C119 372 139 309 172 277C204 245 272 246 317 224C361 201 394 151 440 143C486 135 550 154 594 176C638 199 684 239 703 279C722 319 711 373 707 416ZM757 400C766 460 827 545 805 596C783 647 687 686 624 705C561 725 491 719 428 715C365 711 303 707 246 684C189 661 130 624 89 576C47 529 -13 454 -3 400C6 346 106 302 147 254C188 206 197 150 244 113C291 76 364 35 428 31C492 27 573 57 626 91C679 125 725 183 747 234C768 286 747 340 757 400Z'/%3E%3C/svg%3E");
}

@media (forced-colors: active) {
    .ef-texture {
        display: none;
    }
}

@media print {
    .ef-texture {
        display: none;
    }
}
</style>
