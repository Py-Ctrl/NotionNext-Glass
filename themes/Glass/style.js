/* eslint-disable react/no-unknown-property */
import { themeConsoleStyle } from '@/lib/themeConsoleStyle'
import CONFIG from './config'

const Style = () => {
  return <style jsx global>{`

    /* UI 缩放系数（1 ~ 1.3）：index.js 按视口宽度写到 <html> 上，窗口越宽值越大。
       需要随窗口放大的尺寸写成 calc(基准px * var(--glass-u))，
       别再写死两档 —— 那是"窗口最大化后整页像缩水"的根源。
       必须挂在 :root：#theme-glass 上的 style 由 React 接管，会被重渲染覆盖掉。 */
    :root {
      --glass-u: 1;
    }

    /* ========== 主题切换器（在 #theme-glass 之外，单独定义一套同材质 token）==========
       原样式是 Tailwind 的 white/gray/indigo + 大写追踪标签 + hover 缩放，
       在一张暖色玻璃页面上像两个不同的产品。这里把它收成同一种玻璃。
       本样式只在 Glass 主题加载，不会影响其它主题。 */
    :root {
      --gsw-surface: rgba(248, 242, 232, 0.72);
      --gsw-surface-strong: rgba(250, 246, 238, 0.86);
      --gsw-inset: rgba(255, 255, 255, 0.2);
      --gsw-border: rgba(255, 255, 255, 0.48);
      --gsw-rule: rgba(58, 45, 31, 0.12);
      --gsw-ink: #241d17;
      --gsw-ink-2: #4a4036;
      --gsw-ink-3: #6b6054;
    }

    #draggableBox {
      border: 1px solid var(--gsw-border) !important;
      border-radius: 14px !important;
      background: var(--gsw-surface) !important;
      backdrop-filter: blur(20px) saturate(1.5);
      -webkit-backdrop-filter: blur(20px) saturate(1.5);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.6),
        0 14px 34px -18px rgba(46, 36, 26, 0.45) !important;
      color: var(--gsw-ink);
    }

    #draggableBox button {
      color: var(--gsw-ink-2) !important;
      border-radius: 8px !important;
      font-weight: 400 !important;
    }

    #draggableBox button:hover {
      background: var(--gsw-inset) !important;
      color: var(--gsw-ink) !important;
    }

    /* 靛蓝小方块 → 同材质玻璃片；拖拽手柄不抢眼 */
    #draggableBox span[class*='indigo'] {
      background: var(--gsw-inset) !important;
      color: var(--gsw-ink-2) !important;
      border-radius: 6px !important;
    }

    #draggableBox span[class*='text-gray-4'] {
      color: var(--gsw-ink-3) !important;
    }

    .glass-theme-drawer {
      background: var(--gsw-surface-strong) !important;
      backdrop-filter: blur(28px) saturate(1.4);
      -webkit-backdrop-filter: blur(28px) saturate(1.4);
      border-right-color: var(--gsw-rule) !important;
      color: var(--gsw-ink);
      box-shadow: 0 24px 80px -40px rgba(46, 36, 26, 0.6) !important;
    }

    .glass-theme-head {
      background: var(--gsw-surface-strong) !important;
      border-bottom-color: var(--gsw-rule) !important;
    }

    .glass-theme-eyebrow {
      text-transform: none !important;
      letter-spacing: 0 !important;
      font-weight: 500 !important;
      color: var(--gsw-ink-3) !important;
    }

    .glass-theme-card {
      background: var(--gsw-inset) !important;
      border-color: var(--gsw-rule) !important;
      border-radius: 12px !important;
      box-shadow: none !important;
    }

    .glass-theme-card:hover {
      border-color: rgba(58, 45, 31, 0.28) !important;
      box-shadow: 0 8px 24px -16px rgba(46, 36, 26, 0.5) !important;
    }

    .glass-theme-card.active {
      border-color: rgba(58, 45, 31, 0.4) !important;
      box-shadow: inset 0 0 0 1px rgba(58, 45, 31, 0.24) !important;
    }

    .glass-theme-card span[class*='text-gray-8'] {
      color: var(--gsw-ink) !important;
      font-weight: 500 !important;
    }

    .glass-theme-tier {
      border-color: var(--gsw-rule) !important;
      background: transparent !important;
      color: var(--gsw-ink-3) !important;
      letter-spacing: 0 !important;
    }

    .glass-theme-check {
      background: var(--gsw-ink) !important;
      color: var(--gsw-surface-strong) !important;
      box-shadow: none !important;
    }

    .glass-theme-cover {
      border-radius: 9px !important;
      box-shadow: none !important;
    }

    .glass-theme-cover:hover {
      transform: none !important;
    }

    .dark #draggableBox,
    .dark .glass-theme-drawer,
    .dark .glass-theme-head {
      background: rgba(30, 27, 24, 0.82) !important;
      border-color: rgba(255, 255, 255, 0.14) !important;
    }

    /* ========== 全局背景 — 玻璃效果可见的关键 ========== */
    #theme-glass {
      /* 玻璃面接近纸白：保证阅读区是纸感而不是被壁纸洗成灰。
         仍保留 backdrop-filter，折射在卡片边缘可见（透镜卡片由 useLensBackdrop
         覆盖成 url(#id)，不受这里影响）。 */
      /* 玻璃面：这是 Glass 主题，一切面都是玻璃 —— 没有实心纸。
         --glass-bg 是 chrome（顶栏、底栏、悬浮键）的透光面；
         --paper-bg 是内容面（文章、侧栏），比 chrome 稍厚一点、模糊更重，
         用来压住正文对比度，但它仍然是"透光的玻璃"，不是实心固体。
         层级的差别靠模糊半径、透光率和描边高光来区分，不靠把某一层做成实心。 */
      --glass-bg: rgba(248, 242, 232, 0.58);
      --paper-bg: rgba(246, 238, 224, 0.5);
      --paper-bg-solid: rgba(248, 242, 232, 0.7);
      --paper-inset: rgba(255, 255, 255, 0.18);
      --glass-border: rgba(255, 255, 255, 0.42);
      --glass-border-strong: rgba(255, 255, 255, 0.7);
      /* 玻璃的边：1px 亮边（specular）+ 极浅的环境影。
         高光在上沿、暗边在下沿，是玻璃片而不是纸片的关键。 */
      --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.62),
        inset 0 -1px 0 rgba(255, 255, 255, 0.2), 0 10px 30px -18px rgba(46, 36, 26, 0.55);
      --glass-shadow-raised: inset 0 1px 0 rgba(255, 255, 255, 0.7),
        inset 0 -1px 0 rgba(255, 255, 255, 0.24), 0 16px 40px -20px rgba(46, 36, 26, 0.6);
      --dock-bg: rgba(250, 245, 237, 0.74);
      --glass-blur: 20px;
      --glass-radius: 18px;
      /* 三个文本角色，全部从暖墨里来，不用纯黑也不用纯灰 */
      --ink-1: #241d17;
      --ink-2: #332a22;
      --ink-3: #63594e;
      /* 字体分工：标题衬线（书页）、正文系统无衬线、数字与元信息等宽 */
      --font-display: Bitter, 'Noto Serif SC', 'Songti SC', SimSun, Georgia,
        'Times New Roman', serif;
      --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo,
        Consolas, 'Liberation Mono', monospace;
      /* 强调色 —— 石墨（graphite），不是彩色。
         玻璃的材质感本身就够有辨识度，再压一个高饱和的彩色只会和壁纸抢戏
         （之前的赤陶红就是这个问题）。链接/选中/焦点一律用墨色深浅表达，
         整页唯一的颜色交给壁纸照片。
         仍保留 "R G B" 通道写法和 lib/glassAccent.js 的注入位，方便随时换色。 */
      --glass-accent-rgb: var(--glass-accent-light-rgb, 36 29 23);
      --glass-accent-strong-rgb: var(--glass-accent-strong-light-rgb, 12 10 8);
      --glass-accent-alt-rgb: var(--glass-accent-alt-light-rgb, 78 68 58);
      --glass-accent-deep-rgb: var(--glass-accent-deep-light-rgb, 20 16 12);
      /* 苹果风格缓动：交互统一用 --ease-apple；需要更柔和的位移用 --ease-soft */
      --ease-apple: cubic-bezier(0.16, 1, 0.3, 1);
      --ease-soft: cubic-bezier(0.2, 0.8, 0.2, 1);
      color-scheme: light;
      min-height: 100vh;
      /* 纸：干净的暖白纸面，不放彩色 wash（那会让玻璃面发脏）。
         有壁纸时由 .glass-bg-image 覆盖这一层，折射仍然采样壁纸。 */
      background: #f7f4ee;
      background-attachment: fixed;
    }

    /* 图片壁纸：Notion 站点封面（或 LIQUID_BG_IMAGE）当全站壁纸。
       三层：暖色蒙版 → 暖色「染色」层 → 照片。
       中间那层用 background-blend-mode: color 把照片染成暖调单色：冷蓝天空的封面
       不再跟暖色玻璃打架，但照片的明暗结构保留着 —— 玻璃要折射的正是这些结构，
       所以蒙版只能压到 0.16，不能把照片洗平（洗平了玻璃就只剩一块白板）。
       --glass-bg-image / --glass-veil* 由 themes/Glass/index.js 内联注入。 */
    #theme-glass.glass-bg-image {
      /* 背景采样是折射的原料，所以壁纸必须保留真实的明暗结构 —— 不能洗成白墙。
         color 混合把照片染成暖沙单色，0.26 的暖蒙版只压高光；
         外圈一层同色系的柔光做体积感，不是彩色 wash。 */
      background:
        radial-gradient(58% 46% at 26% 0%, rgba(250, 245, 236, 0.5), transparent 100%),
        radial-gradient(120% 90% at 50% 0%, rgba(255, 248, 234, 0) 45%, rgba(142, 116, 87, 0.08) 100%),
        linear-gradient(var(--glass-veil), var(--glass-veil)),
        linear-gradient(#b3936f, #b3936f),
        var(--glass-bg-image) center 68% / cover no-repeat;
      background-blend-mode: normal, normal, normal, color, normal;
      background-attachment: fixed;
    }

    .dark #theme-glass {
      --glass-bg: rgba(30, 27, 24, 0.5);
      --paper-bg: rgba(30, 27, 24, 0.48);
      --paper-bg-solid: rgba(30, 26, 23, 0.65);
      --paper-inset: rgba(255, 255, 255, 0.05);
      --dock-bg: rgba(34, 30, 26, 0.62);
      --glass-border: rgba(255, 255, 255, 0.14);
      --glass-border-strong: rgba(255, 255, 255, 0.26);
      --glass-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16),
        inset 0 -1px 0 rgba(255, 255, 255, 0.04), 0 12px 32px -18px rgba(0, 0, 0, 0.9);
      --glass-shadow-raised: inset 0 1px 0 rgba(255, 255, 255, 0.2),
        inset 0 -1px 0 rgba(255, 255, 255, 0.06), 0 18px 44px -20px rgba(0, 0, 0, 0.95);
      --ink-1: #f2ebdf;
      --ink-2: #bcb1a2;
      --ink-3: #8b8175;
      /* 暗色下强调色提亮成浅墨，否则深底上压不住。
         暗色走 --glass-accent-dark-*，由 lib/glassAccent.js 写在 <html> 上
         （.dark 就在 <html> 上，靠继承落到 #theme-glass）。 */
      --glass-accent-rgb: var(--glass-accent-dark-rgb, 240 233 222);
      --glass-accent-strong-rgb: var(--glass-accent-strong-dark-rgb, 255 252 246);
      --glass-accent-alt-rgb: var(--glass-accent-alt-dark-rgb, 206 197 184);
      --glass-accent-deep-rgb: var(--glass-accent-deep-dark-rgb, 224 216 204);
      color-scheme: dark;
      /* 墨：干净的深墨底，不放彩色 wash。 */
      background: #171512;
      background-attachment: fixed;
    }

    /* 暗色壁纸：照片只留一点纹理，不能留亮度 —— 深底上任何一块亮沙地
       都会把整页的层级毁掉。用 0.88 的近黑暖调压住，剩下的是织物感。 */
    .dark #theme-glass.glass-bg-image {
      background:
        linear-gradient(rgba(11, 9, 7, 0.88), rgba(11, 9, 7, 0.88)),
        var(--glass-bg-image) center 68% / cover no-repeat;
      background-blend-mode: normal;
      background-attachment: fixed;
    }

    /* ========== GlassCard（移植自 LiquidGlass-Vue / GlassCard.vue） ==========
       上游靠 WebGL2 做折射，我们仍然用 SVG 透镜折射真实页面；
       这里补的是它"看起来厚"的那几层：bezel 边缘、镜面高光（rimShine）、
       内侧暗边（inner）、上沿反射（mirror）、极轻的色散边。
       全部是 CSS 层叠，不采样、不跑滤镜，成本接近 0。 */
    #theme-glass .gc-card {
      position: relative;
      isolation: isolate;
      border-radius: var(--glass-radius);
      background: var(--paper-bg);
      backdrop-filter: blur(var(--glass-blur)) saturate(1.5);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.5);
      border: var(--gc-border-w, 1px) solid rgba(255, 255, 255, var(--gc-border-a, 0.32));
      box-shadow:
        0 1px 1px rgba(46, 36, 26, 0.05),
        0 18px 40px -26px rgba(46, 36, 26, 0.42);
      overflow: hidden;
      transition: border-color 0.18s var(--ease-soft), box-shadow 0.18s var(--ease-soft);
    }

    #theme-glass .gc-card:hover {
      border-color: rgba(255, 255, 255, calc(var(--gc-border-a, 0.32) + 0.2));
      box-shadow:
        0 1px 1px rgba(46, 36, 26, 0.06),
        0 22px 48px -26px rgba(46, 36, 26, 0.5);
    }

    /* rim：上沿约 3px 的镜面光 + 下沿反射光，模拟玻璃切边的厚度 */
    #theme-glass .gc-rim {
      position: absolute;
      inset: 0;
      z-index: 3;
      border-radius: inherit;
      pointer-events: none;
      background:
        linear-gradient(180deg, rgba(255, 255, 255, calc(var(--gc-rim-shine, 0.74) * 0.9)) 0, rgba(255, 255, 255, 0) 3px),
        linear-gradient(0deg, rgba(255, 255, 255, calc(var(--gc-rim, 0.85) * 0.42)) 0, rgba(255, 255, 255, 0) 2px),
        linear-gradient(90deg, rgba(255, 255, 255, calc(var(--gc-rim, 0.85) * 0.35)) 0, rgba(255, 255, 255, 0) 1.5px),
        linear-gradient(270deg, rgba(255, 255, 255, calc(var(--gc-rim, 0.85) * 0.35)) 0, rgba(255, 255, 255, 0) 1.5px);
    }

    /* inner：内侧暗边 + 顶部落光，玻璃才有"厚度"而不是一张贴纸 */
    #theme-glass .gc-inner {
      position: absolute;
      inset: 0;
      z-index: 2;
      border-radius: inherit;
      pointer-events: none;
      box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.26),
        inset 0 2px 5px -3px rgba(255, 255, 255, calc(var(--gc-inner, 0.55) + 0.3)),
        inset 0 -14px 28px -22px rgba(46, 36, 26, 0.55),
        /* 色散边：左右各一条极淡的冷暖错位，对应上游 dispersion 0.32 */
        1px 0 0 rgba(255, 138, 96, 0.05),
        -1px 0 0 rgba(96, 148, 255, 0.05);
    }

    /* mirror：上沿映到周围画面的一层，极淡 */
    #theme-glass .gc-mirror {
      position: absolute;
      inset: 0;
      z-index: 1;
      border-radius: inherit;
      pointer-events: none;
      background: linear-gradient(
        180deg,
        rgba(255, 255, 255, calc(var(--gc-mirror, 1.15) * 0.07)),
        rgba(255, 255, 255, 0) 26%
      );
    }

    /* 卡片自身内容压在光学层之上 */
    #theme-glass .gc-card > *:not(.gc-rim):not(.gc-inner):not(.gc-mirror) {
      position: relative;
      z-index: 4;
    }

    .dark #theme-glass .gc-card {
      background: var(--paper-bg);
      border-color: rgba(255, 255, 255, 0.45);
      box-shadow:
        0 1px 1px rgba(0, 0, 0, 0.4),
        0 18px 40px -26px rgba(0, 0, 0, 0.9);
    }

    .dark #theme-glass .gc-rim {
      background:
        linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0, rgba(255, 255, 255, 0) 3px),
        linear-gradient(0deg, rgba(255, 255, 255, 0.14) 0, rgba(255, 255, 255, 0) 2px);
    }

    .dark #theme-glass .gc-inner {
      box-shadow:
        inset 0 0 0 1px rgba(255, 255, 255, 0.12),
        inset 0 2px 5px -3px rgba(255, 255, 255, 0.26),
        inset 0 -14px 28px -22px rgba(0, 0, 0, 0.8);
    }

    /* ========== 小控件玻璃：GlassButton / GlassSearch / GlassInput / GlassTabs =========
       这四个是移植 LiquidGlass-Vue 的同名组件（MIT）：
       外形、尺寸、交互状态照搬，玻璃本身改用本主题的 CSS 面 + 描边 + 内侧高光。
       它们都很小，不挂 SVG 透镜 —— 每帧一次 backdrop 采样换不来可见收益，
       而且嵌在已带 backdrop-filter 的卡片里时，祖先就是 backdrop root。 */
    #theme-glass .g-btn,
    #theme-glass .g-search,
    #theme-glass .g-input,
    #theme-glass .g-tabs {
      background: var(--paper-bg);
      backdrop-filter: blur(var(--glass-blur)) saturate(1.45);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.45);
      border: 1px solid rgba(255, 255, 255, 0.5);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.72),
        inset 0 -1px 0 rgba(255, 255, 255, 0.24),
        0 10px 24px -18px rgba(46, 36, 26, 0.45);
    }

    .dark #theme-glass .g-btn,
    .dark #theme-glass .g-search,
    .dark #theme-glass .g-input,
    .dark #theme-glass .g-tabs {
      border-color: rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        0 10px 24px -18px rgba(0, 0, 0, 0.85);
    }

    /* ---- 按钮 ---- */
    #theme-glass .g-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 999px;
      font-weight: 500;
      white-space: nowrap;
      color: var(--ink-1);
      cursor: pointer;
      transition:
        border-color 0.16s var(--ease-soft),
        box-shadow 0.16s var(--ease-soft),
        transform 0.16s var(--ease-soft);
    }

    #theme-glass .g-btn:hover {
      border-color: rgba(255, 255, 255, 0.78);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.85),
        0 12px 26px -16px rgba(46, 36, 26, 0.5);
    }

    #theme-glass .g-btn:active {
      transform: translateY(0.5px) scale(0.985);
      box-shadow: inset 0 2px 6px -3px rgba(46, 36, 26, 0.32);
    }

    #theme-glass .g-btn:focus-visible {
      outline: 2px solid rgb(var(--glass-accent-rgb) / 0.45);
      outline-offset: 2px;
    }

    #theme-glass .g-btn-icon {
      display: inline-flex;
      align-items: center;
    }

    /* 实心（提交/主操作）：墨色块，反白文字 */
    #theme-glass .g-btn-tinted {
      background: rgb(var(--glass-accent-rgb));
      /* 不能用 rgb(var(--paper-bg-solid))：那个 token 本身是 rgba(...)，
         塞进 rgb() 是非法值，颜色会退回继承色 → 深底深字，整个按钮看不见字。 */
      color: #faf6ee;
      border-color: transparent;
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.18),
        0 8px 20px -12px rgba(36, 29, 23, 0.6);
    }

    #theme-glass .g-btn-tinted:hover {
      background: rgb(var(--glass-accent-strong-rgb));
      border-color: transparent;
    }

    #theme-glass .g-btn:disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    /* ---- 搜索框 ---- */
    #theme-glass .g-search {
      display: flex;
      align-items: center;
      gap: 10px;
      height: 44px;
      padding: 0 14px;
      border-radius: 999px;
      color: var(--ink-2);
      transition: border-color 0.16s var(--ease-soft), box-shadow 0.16s var(--ease-soft);
    }

    #theme-glass .g-search.is-focused {
      border-color: rgba(255, 255, 255, 0.85);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        0 0 0 2px rgb(var(--glass-accent-rgb) / 0.12),
        0 10px 24px -18px rgba(46, 36, 26, 0.45);
    }

    #theme-glass .g-search-icon {
      width: 16px;
      height: 16px;
      flex-shrink: 0;
      color: var(--ink-3);
    }

    #theme-glass .g-search.is-focused .g-search-icon {
      color: var(--ink-1);
    }

    #theme-glass .g-search-input {
      flex: 1;
      min-width: 0;
      height: 100%;
      background: transparent;
      border: 0;
      outline: none;
      font-size: 13px;
      color: var(--ink-1);
    }

    #theme-glass .g-search-input::placeholder,
    #theme-glass .g-search-placeholder {
      color: var(--ink-3);
      font-size: 13px;
    }

    #theme-glass .g-search-placeholder {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    #theme-glass .g-search-clear,
    #theme-glass .g-input-clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--ink-3);
      cursor: pointer;
      transition: color 0.14s var(--ease-soft), background-color 0.14s var(--ease-soft);
    }

    #theme-glass .g-search-clear:hover,
    #theme-glass .g-input-clear:hover {
      color: var(--ink-1);
      background: rgba(255, 255, 255, 0.5);
    }

    #theme-glass .g-search-clear svg,
    #theme-glass .g-input-clear svg {
      width: 12px;
      height: 12px;
    }

    #theme-glass .g-search-kbd {
      flex-shrink: 0;
      padding: 2px 5px;
      border: 1px solid rgba(58, 45, 31, 0.14);
      border-radius: 5px;
      font-family: var(--font-mono);
      font-size: 10px;
      line-height: 1;
      color: var(--ink-3);
    }

    /* ---- 输入框（含密码）---- */
    #theme-glass .g-field {
      display: flex;
      flex-direction: column;
      gap: 6px;
      width: 100%;
    }

    #theme-glass .g-field-label {
      font-size: 13px;
      font-weight: 500;
      color: var(--ink-2);
      transition: color 0.16s var(--ease-soft);
    }

    #theme-glass .g-field-label.is-focused {
      color: var(--ink-1);
    }

    #theme-glass .g-input {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 48px;
      padding: 0 16px;
      border-radius: 999px;
      transition: border-color 0.16s var(--ease-soft), box-shadow 0.16s var(--ease-soft);
    }

    #theme-glass .g-input.is-focused {
      border-color: rgba(255, 255, 255, 0.88);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.9),
        0 0 0 2px rgb(var(--glass-accent-rgb) / 0.14),
        0 10px 24px -18px rgba(46, 36, 26, 0.45);
    }

    #theme-glass .g-input.is-invalid {
      border-color: rgba(179, 38, 30, 0.5);
    }

    #theme-glass .g-input-native {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: 0;
      outline: none;
      background: transparent;
      font-size: 15px;
      font-weight: 500;
      letter-spacing: 0.02em;
      color: var(--ink-1);
      caret-color: var(--ink-1);
    }

    #theme-glass .g-input-native::placeholder {
      font-weight: 400;
      letter-spacing: 0;
      color: var(--ink-3);
    }

    #theme-glass .g-field-error {
      font-size: 12px;
      color: #b3261e;
    }

    /* ---- 分段控件 ---- */
    #theme-glass .g-tabs {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 2px;
      padding: 6px;
      border-radius: 999px;
    }

    #theme-glass .g-tabs-indicator,
    #theme-glass .g-dock-indicator {
      position: absolute;
      top: 6px;
      left: 6px;
      height: calc(100% - 12px);
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.55);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 2px 8px -6px rgba(46, 36, 26, 0.5);
      transition: transform 0.32s var(--ease-apple);
      pointer-events: none;
      z-index: 1;
    }

    .dark #theme-glass .g-tabs-indicator,
    .dark #theme-glass .g-dock-indicator {
      background: rgba(255, 255, 255, 0.12);
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
    }

    /* ---- 底部导航（GlassDock）：比上游的 28~40px 控件放大一档 ---- */
    #theme-glass .g-dock {
      position: fixed;
      bottom: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 30;
      height: 68px;
      border-radius: 34px;
      overflow: hidden;
      /* 底栏玻璃：SVG 透镜负责折射（useLensBackdrop 会写 inline backdrop-filter），
         这里只给底色和描边。fill 不能太透，否则下面的正文会从字缝里冒出来 */
      background: var(--dock-bg);
      border: 1px solid rgba(255, 255, 255, 0.55);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.7),
        0 14px 34px -18px rgba(46, 36, 26, 0.5);
    }

    .dark #theme-glass .g-dock {
      border-color: rgba(255, 255, 255, 0.14);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.12),
        0 14px 34px -18px rgba(0, 0, 0, 0.9);
    }

    #theme-glass .g-dock-track {
      position: relative;
      display: flex;
      align-items: stretch;
      height: 100%;
      padding: 6px;
      border-radius: inherit;
    }

    #theme-glass .g-dock-indicator {
      top: 6px;
      left: 6px;
      height: 56px;
      background: rgba(255, 255, 255, 0.72);
      box-shadow:
        inset 0 1px 0 rgba(255, 255, 255, 0.95),
        0 2px 6px -3px rgba(46, 36, 26, 0.45);
    }

    #theme-glass .g-dock-item {
      position: relative;
      z-index: 2;
      flex: 1 1 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 3px;
      min-width: 0;
      border: 0;
      border-radius: 999px;
      background: transparent;
      color: var(--ink-2);
      cursor: pointer;
      transition: color 0.18s var(--ease-soft), transform 0.18s var(--ease-soft);
    }

    #theme-glass .g-dock-item:hover {
      color: var(--ink-1);
      background: rgba(255, 255, 255, 0.28);
    }

    #theme-glass .g-dock-item:active {
      transform: scale(0.96);
    }

    #theme-glass .g-dock-item.is-active {
      color: var(--ink-1);
    }

    #theme-glass .g-dock-icon svg {
      width: 20px;
      height: 20px;
      display: block;
    }

    #theme-glass .g-dock-label {
      font-size: 11.5px;
      font-weight: 500;
      line-height: 1;
      white-space: nowrap;
    }

    .dark #theme-glass .g-dock-item.is-active {
      color: var(--ink-1);
    }

    /* 手机上 9 个入口挤在 360px 里，标签会互相压住：小屏只留图标 */
    @media (max-width: 640px) {
      #theme-glass .g-dock-label {
        display: none;
      }

      #theme-glass .g-dock-track {
        height: 58px;
      }

      #theme-glass .g-dock-indicator {
        height: 46px;
      }
    }

    /* ========== 高光跟随：把已有光晕变量注册成可插值类型 ========== */
    /* 主题本来就有一套跟随鼠标的光晕（::before 边框光晕用 --glow-x/--glow-y，
       ::after 内部聚光用 --mouse-x/--mouse-y），但这四个变量是无类型字符串 ——
       浏览器无法在两次取值之间插值，指针一动光晕就是"跳"的。
       注册成具体类型后，配合卡片上的 transition，光晕会平滑滑向指针。
       这是透镜（折射）之外补上的"反射"层，也是 iOS 26 Liquid Glass 以
       specular 而非折射为核心差异的那一层。 */
    @property --glow-x {
      syntax: '<length>';
      inherits: true;
      initial-value: -1000px;
    }

    @property --glow-y {
      syntax: '<length>';
      inherits: true;
      initial-value: -1000px;
    }

    @property --mouse-x {
      syntax: '<percentage>';
      inherits: true;
      initial-value: 50%;
    }

    @property --mouse-y {
      syntax: '<percentage>';
      inherits: true;
      initial-value: 50%;
    }

    /* ========== 主内容栏宽度 ========== */
    /* 跟着视口连续放大：1024 以下铺满，之上从 768px 起乘 --glass-u，
       超宽屏换 800px 基准。固定 max-w-3xl 会让 2K/4K 下正文窄成一条；
       基准再调大会让 1920 下正文行宽失控（实测 880 就偏胖了）。 */
    #theme-glass .glass-content-col {
      width: 100%;
    }
    @media (min-width: 1024px) {
      #theme-glass .glass-content-col {
        max-width: calc(768px * var(--glass-u));
      }
    }
    @media (min-width: 1920px) {
      #theme-glass .glass-content-col {
        max-width: calc(800px * var(--glass-u));
      }
    }

    /* ========== 玻璃卡片 ========== */
    #theme-glass .glass-card {
      position: relative;
      overflow: hidden;
      background: var(--glass-bg);
      backdrop-filter: blur(var(--glass-blur)) saturate(1.4);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.4);
      border: 1px solid var(--glass-border);
      border-radius: var(--glass-radius);
      box-shadow: var(--glass-shadow);
      /* 只动会变的属性：之前是 transform/opacity/shadow/border 一起 0.3s，
         加上四个光晕变量，鼠标一动整块玻璃都在重绘 */
      transition:
        background-color 0.16s var(--ease-soft),
        border-color 0.16s var(--ease-soft),
        box-shadow 0.16s var(--ease-soft);
    }

    /* ========== 内容面：玻璃，比 chrome 厚一档 ========== */
    /* 正文要读，所以这里的透光率比顶栏低、模糊半径更大（24px）——
       背后的照片被糊成色块，文字对比度稳；但照片的光和色仍然透进来，
       边缘还能看到 1px 亮边。这就是 Glass 主题该有的面。
       之前把它做成 97% 的实心纸，等于把主题的名字改了。 */
    #theme-glass .glass-paper {
      position: relative;
      background: var(--paper-bg);
      backdrop-filter: blur(24px) saturate(1.7);
      -webkit-backdrop-filter: blur(24px) saturate(1.7);
      border: 1px solid var(--glass-border);
      border-radius: var(--glass-radius);
      box-shadow: var(--glass-shadow);
      transition:
        border-color 0.16s var(--ease-soft),
        box-shadow 0.16s var(--ease-soft);
    }

    .dark #theme-glass .glass-paper {
      background: var(--paper-bg);
      border-color: var(--glass-border);
      box-shadow: var(--glass-shadow);
    }

    /* 顶栏永远是浅色 chrome，不受壁纸那块暗区影响 —— 文字要压得住 */
    #theme-glass #glass-infobar {
      background: rgba(250, 246, 238, 0.74);
    }

    .dark #theme-glass #glass-infobar {
      background: rgba(30, 27, 24, 0.78);
    }

    /* ========== 排版工具：衬线标题 / 等宽数字 / 书脊线 ========== */
    #theme-glass .glass-display {
      font-family: var(--font-display);
      font-weight: 400;
      letter-spacing: 0;
      color: var(--ink-1);
    }

    #theme-glass .glass-mono {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      letter-spacing: 0;
    }

    /* 签名细节：2px 赤陶书脊线。只出现在栏目名与选中项之前，别处不用。 */
    #theme-glass .glass-spine::before {
      content: '';
      display: inline-block;
      width: 2px;
      height: 0.9em;
      margin-right: 10px;
      vertical-align: -0.08em;
      border-radius: 1px;
      background: rgb(var(--glass-accent-rgb));
    }

    /* 公告里的链接：默认带下划线的蓝/赤陶链接在正文里像 2005 年的网页，
       这里收成墨色 + 一条赤陶细下边线，hover 才亮起来 */
    #theme-glass #announcement-content a {
      color: var(--ink-1);
      text-decoration: none;
      border-bottom: 1px solid rgb(var(--glass-accent-rgb) / 0.35);
      transition: color 0.14s var(--ease-soft), border-color 0.14s var(--ease-soft);
    }

    #theme-glass #announcement-content a:hover {
      color: rgb(var(--glass-accent-deep-rgb));
      border-bottom-color: rgb(var(--glass-accent-rgb));
    }

    #theme-glass #announcement-content p {
      margin: 0 0 6px;
    }

    #theme-glass #announcement-content > div > div:last-child p:last-child {
      margin-bottom: 0;
    }

    /* ========== 卡片交互光晕（Win10 21H2 任务栏风格） ========== */
    /* Algolia 搜索弹窗 */
    #theme-glass .algolia-glass-card {
      position: relative;
      overflow: hidden;
      transition:
        --glow-x 90ms linear,
        --glow-y 90ms linear,
        --mouse-x 120ms linear,
        --mouse-y 120ms linear;
    }

    /* 边框光晕：跟随鼠标，只在边框区域显示 */
    #theme-glass .glass-card::before,
    #theme-glass .glass-post-item::before,
    #theme-glass .glass-sidebar::before,
    #theme-glass .algolia-glass-card::before {
      content: '';
      position: absolute;
      inset: 0;
      padding: 1px;
      border-radius: inherit;
      background: radial-gradient(
        200px circle at var(--glow-x, -1000px) var(--glow-y, -1000px),
        rgb(var(--glass-accent-rgb) / 0.9),
        rgb(var(--glass-accent-alt-rgb) / 0.5),
        transparent 60%
      );
      -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
      -webkit-mask-composite: xor;
      mask-composite: exclude;
      pointer-events: none;
      z-index: 1;
      opacity: 0;
      transition: opacity 0.3s var(--ease-apple);
    }

    /* 内部聚光：跟随鼠标，卡片内部淡光 */
    #theme-glass .glass-card::after,
    #theme-glass .glass-post-item::after,
    #theme-glass .glass-sidebar::after,
    #theme-glass .algolia-glass-card::after {
      content: '';
      position: absolute;
      inset: 0;
      background: radial-gradient(
        600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgb(var(--glass-accent-rgb) / 0.1),
        transparent 40%
      );
      opacity: 0;
      transition: opacity 0.3s var(--ease-apple);
      pointer-events: none;
      z-index: 0;
      border-radius: inherit;
    }

    /* 仅在支持 hover 的设备（非触摸）上启用鼠标聚光 */
    @media (hover: hover) {
      #theme-glass .glass-card:hover::before,
      #theme-glass .glass-post-item:hover::before,
      #theme-glass .glass-sidebar:hover::before,
      #theme-glass .algolia-glass-card:hover::before {
        opacity: 1;
      }

      #theme-glass .glass-card:hover::after,
      #theme-glass .glass-post-item:hover::after,
      #theme-glass .glass-sidebar:hover::after,
      #theme-glass .algolia-glass-card:hover::after {
        opacity: 1;
      }
    }

    /* 触摸设备完全禁用 ::before/::after 伪元素，节省资源 */
    @media (pointer: coarse) {
      #theme-glass .glass-card::before,
      #theme-glass .glass-post-item::before,
      #theme-glass .glass-sidebar::before,
      #theme-glass .algolia-glass-card::before,
      #theme-glass .glass-card::after,
      #theme-glass .glass-post-item::after,
      #theme-glass .glass-sidebar::after,
      #theme-glass .algolia-glass-card::after {
        display: none;
      }
    }

    /* 暗色模式 */
    .dark #theme-glass .glass-card::before,
    .dark #theme-glass .glass-post-item::before,
    .dark #theme-glass .glass-sidebar::before,
    .dark #theme-glass .algolia-glass-card::before {
      background: radial-gradient(
        200px circle at var(--glow-x, -1000px) var(--glow-y, -1000px),
        rgb(var(--glass-accent-rgb) / 0.9),
        rgb(var(--glass-accent-alt-rgb) / 0.5),
        transparent 60%
      );
    }

    .dark #theme-glass .glass-card::after,
    .dark #theme-glass .glass-post-item::after,
    .dark #theme-glass .glass-sidebar::after,
    .dark #theme-glass .algolia-glass-card::after {
      background: radial-gradient(
        600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgb(var(--glass-accent-rgb) / 0.12),
        transparent 40%
      );
    }

    /* 鼠标跟随的赤陶光晕整层停用：每块玻璃都在发光，等于没有焦点。
       伪元素留着不删，是为了不碰下面 1400 行里对 ::before/::after 的其它引用。 */
    #theme-glass .glass-card::before,
    #theme-glass .glass-card::after,
    #theme-glass .glass-post-item::before,
    #theme-glass .glass-post-item::after,
    #theme-glass .glass-sidebar::before,
    #theme-glass .glass-sidebar::after,
    #theme-glass .algolia-glass-card::before,
    #theme-glass .algolia-glass-card::after {
      display: none;
    }

    #theme-glass .glass-card:hover {
      border-color: var(--glass-border-strong);
    }

    /* ========== 评论区卡片：触屏端不吃 backdrop-filter ==========
       backdrop-filter 会为后代建立包含块并成为 backdrop root，嵌入式评论组件会错位
       甚至不渲染（Android WebView 尤甚）。去掉它，用更实的背景保住玻璃观感。 */
    @media (hover: none), (pointer: coarse) {
      #theme-glass .glass-card.glass-comment {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        background: rgba(255, 255, 255, 0.72);
      }

      .dark #theme-glass .glass-card.glass-comment {
        background: rgba(18, 18, 32, 0.72);
      }
    }

    /* ========== 玻璃导航栏 ========== */
    #theme-glass .glass-nav {
      background: var(--glass-bg);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid var(--glass-border);
      transition: all 0.3s var(--ease-apple);
    }

    .dark #theme-glass .glass-nav {
      background: rgba(15, 15, 25, 0.7);
      border-bottom-color: rgba(255, 255, 255, 0.06);
    }

    /* ========== 玻璃按钮 ========== */
    #theme-glass .glass-btn {
      background: var(--paper-inset);
      border: 1px solid var(--glass-border);
      border-radius: 10px;
      padding: 8px 16px;
      cursor: pointer;
      font-size: 14px;
      color: var(--ink-1);
      transition:
        background-color 0.14s var(--ease-soft),
        border-color 0.14s var(--ease-soft),
        color 0.14s var(--ease-soft);
    }

    #theme-glass .glass-btn:hover {
      background: transparent;
      border-color: var(--glass-border-strong);
    }

    .dark #theme-glass .glass-btn {
      background: var(--paper-inset);
      border-color: var(--glass-border);
      color: var(--ink-1);
    }

    .dark #theme-glass .glass-btn:hover {
      background: transparent;
      border-color: var(--glass-border-strong);
    }

    /* ========== 搜索框：纸面上的一个凹槽，不是发光框 ========== */
    #theme-glass .glass-search {
      background: var(--paper-inset);
      border: 1px solid var(--glass-border);
      border-radius: 9px;
      transition:
        border-color 0.14s var(--ease-soft),
        background-color 0.14s var(--ease-soft);
    }

    #theme-glass .glass-search:focus-within {
      background: transparent;
      border-color: rgb(var(--glass-accent-rgb) / 0.5);
      box-shadow: 0 0 0 1.5px rgb(var(--glass-accent-rgb) / 0.25);
    }

    /* ========== 标签：小方角，不用胶囊 ========== */
    #theme-glass .glass-tag {
      background: var(--paper-inset);
      border: 1px solid var(--glass-border);
      border-radius: 6px;
      padding: 3px 8px;
      font-size: 12px;
      line-height: 1.5;
      color: var(--ink-2);
      transition:
        color 0.14s var(--ease-soft),
        background-color 0.14s var(--ease-soft),
        border-color 0.14s var(--ease-soft);
      cursor: pointer;
    }

    #theme-glass .glass-tag:hover {
      background: rgb(var(--glass-accent-rgb) / 0.08);
      border-color: rgb(var(--glass-accent-rgb) / 0.28);
      color: rgb(var(--glass-accent-deep-rgb));
    }

    /* ========== 文章卡：一片厚玻璃 ========== */
    #theme-glass .glass-post-item {
      position: relative;
      background: var(--paper-bg);
      backdrop-filter: blur(24px) saturate(1.7);
      -webkit-backdrop-filter: blur(24px) saturate(1.7);
      border: 1px solid var(--glass-border);
      border-radius: var(--glass-radius);
      box-shadow: var(--glass-shadow);
      transition:
        border-color 0.16s var(--ease-soft),
        box-shadow 0.16s var(--ease-soft);
      overflow: hidden;
    }

    .dark #theme-glass .glass-post-item {
      background: var(--paper-bg);
      border-color: var(--glass-border);
      box-shadow: var(--glass-shadow);
    }


    /* hover 只做边框高光的一步变化，不做位移/缩放（位移会让整卡跳动） */
    #theme-glass .glass-post-item:hover {
      border-color: var(--glass-border-strong);
      box-shadow: var(--glass-shadow-raised);
    }

    /* ========== 侧边栏：同一片玻璃，稍微薄一点 ========== */
    #theme-glass .glass-sidebar {
      position: relative;
      overflow: hidden;
      background: var(--paper-bg);
      backdrop-filter: blur(28px) saturate(1.6);
      -webkit-backdrop-filter: blur(28px) saturate(1.6);
      border: 1px solid var(--glass-border);
      border-radius: var(--glass-radius);
      box-shadow: var(--glass-shadow);
      transition:
        border-color 0.16s var(--ease-soft),
        box-shadow 0.16s var(--ease-soft);
    }

    /* 侧栏常驻在视口里，背后可能是壁纸的暗部（夜空/阴影），
       给它比文章卡更厚的暖色玻璃，文字才不会掉进背景里。 */
    #theme-glass .glass-sidebar {
      background: rgba(248, 242, 232, 0.62);
    }

    .dark #theme-glass .glass-sidebar {
      background: rgba(30, 27, 24, 0.6);
    }

    .dark #theme-glass .glass-sidebar {
      background: var(--paper-bg);
      border-color: var(--glass-border);
    }

    /* ========== 悬浮按钮玻璃 ========== */
    #theme-glass .glass-float-btn {
      background: var(--paper-bg);
      border: 1px solid var(--glass-border);
      border-radius: 50%;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition:
        background-color 0.14s var(--ease-soft),
        border-color 0.14s var(--ease-soft);
      box-shadow: var(--glass-shadow);
    }

    #theme-glass .glass-float-btn:hover {
      border-color: var(--glass-border-strong);
    }

    .dark #theme-glass .glass-float-btn {
      background: var(--paper-bg);
    }

    /* ========== 链接：纸上的赤陶字，用深一档保证 4.5:1 ========== */
    #theme-glass .glass-link {
      color: rgb(var(--glass-accent-deep-rgb));
      text-decoration: none;
      transition: color 0.14s var(--ease-soft);
    }

    #theme-glass .glass-link:hover {
      color: rgb(var(--glass-accent-rgb));
    }

    .dark #theme-glass .glass-link {
      color: rgb(var(--glass-accent-alt-rgb));
    }

    .dark #theme-glass .glass-link:hover {
      color: rgb(var(--glass-accent-strong-rgb));
    }

    /* ========== 滚动条 ========== */
    #theme-glass ::-webkit-scrollbar {
      width: 6px;
    }

    #theme-glass ::-webkit-scrollbar-track {
      background: transparent;
    }

    #theme-glass ::-webkit-scrollbar-thumb {
      background: rgb(var(--glass-accent-rgb) / 0.2);
      border-radius: 3px;
    }

    #theme-glass ::-webkit-scrollbar-thumb:hover {
      background: rgb(var(--glass-accent-rgb) / 0.4);
    }

    /* ========== 选中文字 ========== */
    #theme-glass ::selection {
      background: rgb(var(--glass-accent-rgb) / 0.2);
      color: inherit;
    }

    /* ========== 旧版 glassmorphism 兼容 ========== */
    #theme-glass .glassmorphism {
      background: var(--glass-bg);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      border: 1px solid var(--glass-border);
      border-radius: 12px;
    }

    /* ========== Live2D 宠物挂件 ========== */
    #theme-glass #live2d {
      max-width: 100%;
      height: auto;
    }

    #theme-glass .animate-spin-slow {
      animation: spin-slow 8s linear infinite;
    }

    @keyframes spin-slow {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    /* 隐藏全局 APlayer，使用主题自研悬浮播放器替代 */
    .aplayer.aplayer-fixed,
    .aplayer {
      display: none !important;
    }

    /* ========== Algolia 搜索弹窗美化 ========== */

    /* 弹窗主体 */
    #theme-glass #search-wrapper > div:first-child {
      background: rgba(255, 255, 255, 0.72) !important;
      backdrop-filter: blur(28px) saturate(180%) !important;
      -webkit-backdrop-filter: blur(28px) saturate(180%) !important;
      border: 1px solid rgba(255, 255, 255, 0.35) !important;
      border-radius: 20px !important;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.12), inset 0 0 0 1px rgba(255, 255, 255, 0.1) !important;
    }

    .dark #theme-glass #search-wrapper > div:first-child {
      background: rgba(18, 18, 32, 0.78) !important;
      border-color: rgba(255, 255, 255, 0.1) !important;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(255, 255, 255, 0.05) !important;
    }

    /* 标题：单色赤陶，不用 hue 渐变 */
    #theme-glass #search-wrapper .text-2xl {
      color: rgb(var(--glass-accent-rgb)) !important;
    }

    /* 关闭按钮 */
    #theme-glass #search-wrapper .fa-xmark {
      transition: transform 0.25s var(--ease-apple), color 0.25s var(--ease-apple) !important;
    }

    #theme-glass #search-wrapper .fa-xmark:hover {
      transform: rotate(90deg) scale(1.15) !important;
      color: rgb(var(--glass-accent-rgb)) !important;
    }

    /* 搜索输入框 */
    #theme-glass #search-wrapper input[type='text'] {
      background: rgba(255, 255, 255, 0.5) !important;
      border: 1px solid rgba(255, 255, 255, 0.3) !important;
      border-radius: 12px !important;
      color: #1f2937 !important;
      transition: background 0.3s var(--ease-apple), border-color 0.3s var(--ease-apple), box-shadow 0.3s var(--ease-apple), color 0.3s var(--ease-apple) !important;
    }

    #theme-glass #search-wrapper input[type='text']::placeholder {
      color: rgba(107, 114, 128, 0.6) !important;
    }

    #theme-glass #search-wrapper input[type='text']:focus {
      border-color: rgb(var(--glass-accent-rgb)) !important;
      box-shadow: 0 0 0 3px rgb(var(--glass-accent-rgb) / 0.15) !important;
      background: rgba(255, 255, 255, 0.7) !important;
      outline: none !important;
    }

    .dark #theme-glass #search-wrapper input[type='text'] {
      background: rgba(255, 255, 255, 0.06) !important;
      border-color: rgba(255, 255, 255, 0.1) !important;
      color: #e5e7eb !important;
    }

    .dark #theme-glass #search-wrapper input[type='text']::placeholder {
      color: rgba(156, 163, 175, 0.5) !important;
    }

    .dark #theme-glass #search-wrapper input[type='text']:focus {
      border-color: rgb(var(--glass-accent-rgb)) !important;
      box-shadow: 0 0 0 3px rgb(var(--glass-accent-rgb) / 0.15) !important;
      background: rgba(255, 255, 255, 0.1) !important;
    }

    /* 标签组 */
    #theme-glass #search-wrapper #tags-group > a > div {
      background: rgba(255, 255, 255, 0.3) !important;
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      border: 1px solid rgba(255, 255, 255, 0.2) !important;
      border-radius: 10px !important;
      transition: background 0.2s var(--ease-apple), border-color 0.2s var(--ease-apple), color 0.2s var(--ease-apple) !important;
    }

    #theme-glass #search-wrapper #tags-group > a > div:hover {
      background: rgb(var(--glass-accent-rgb) / 0.18) !important;
      border-color: rgb(var(--glass-accent-rgb) / 0.4) !important;
      color: rgb(var(--glass-accent-rgb)) !important;
      transform: scale(1.08) !important;
    }

    .dark #theme-glass #search-wrapper #tags-group > a > div {
      background: rgba(255, 255, 255, 0.05) !important;
      border-color: rgba(255, 255, 255, 0.08) !important;
      color: #d1d5db !important;
    }

    .dark #theme-glass #search-wrapper #tags-group > a > div:hover {
      background: rgb(var(--glass-accent-rgb) / 0.15) !important;
      border-color: rgb(var(--glass-accent-rgb) / 0.3) !important;
      color: rgb(var(--glass-accent-alt-rgb)) !important;
    }

    /* 搜索结果项 */
    #theme-glass #search-wrapper ul li {
      background: transparent !important;
      border: 1px solid transparent !important;
      transition: background 0.2s var(--ease-apple), border-color 0.2s var(--ease-apple), transform 0.2s var(--ease-apple) !important;
    }

    #theme-glass #search-wrapper ul li:hover {
      background: rgb(var(--glass-accent-rgb) / 0.08) !important;
      border-color: rgb(var(--glass-accent-rgb) / 0.2) !important;
      transform: translateX(4px) !important;
    }

    #theme-glass #search-wrapper ul li.bg-blue-600,
    .dark #theme-glass #search-wrapper ul li.bg-blue-600 {
      background: rgb(var(--glass-accent-rgb)) !important;
      border-color: rgb(var(--glass-accent-rgb)) !important;
      color: #fff !important;
    }

    .dark #theme-glass #search-wrapper ul li:hover {
      background: rgb(var(--glass-accent-rgb) / 0.1) !important;
      border-color: rgb(var(--glass-accent-rgb) / 0.2) !important;
    }

    /* 分页按钮 */
    #theme-glass #search-wrapper .cursor-pointer.w-6 {
      background: rgba(255, 255, 255, 0.2) !important;
      backdrop-filter: blur(8px) !important;
      border: 1px solid rgba(255, 255, 255, 0.15) !important;
      border-radius: 8px !important;
      transition: background 0.2s var(--ease-apple), border-color 0.2s var(--ease-apple), color 0.2s var(--ease-apple), transform 0.2s var(--ease-apple) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    #theme-glass #search-wrapper .cursor-pointer.w-6:hover {
      background: rgb(var(--glass-accent-rgb) / 0.15) !important;
      border-color: rgb(var(--glass-accent-rgb) / 0.3) !important;
    }

    #theme-glass #search-wrapper .cursor-pointer.w-6.font-bold {
      background: rgb(var(--glass-accent-rgb)) !important;
      border-color: rgb(var(--glass-accent-rgb)) !important;
      color: white !important;
    }

    .dark #theme-glass #search-wrapper .cursor-pointer.w-6 {
      background: rgba(255, 255, 255, 0.05) !important;
      border-color: rgba(255, 255, 255, 0.08) !important;
      color: #d1d5db !important;
    }

    .dark #theme-glass #search-wrapper .cursor-pointer.w-6.font-bold {
      background: rgb(var(--glass-accent-rgb)) !important;
      color: #171512 !important;
    }

    /* 遮罩层 */
    #theme-glass #search-wrapper > .glassmorphism {
      background: rgba(10, 10, 20, 0.25) !important;
      backdrop-filter: blur(8px) !important;
      -webkit-backdrop-filter: blur(8px) !important;
      border: none !important;
      border-radius: 0 !important;
    }

    /* 底部信息栏 */
    #theme-glass #search-wrapper .fa-algolia {
      color: rgb(var(--glass-accent-rgb)) !important;
    }

    .dark #theme-glass #search-wrapper .fa-algolia {
      color: rgb(var(--glass-accent-rgb)) !important;
    }

    /* ========== 移动端响应式 ========== */
    @media (max-width: 640px) {
      #theme-glass {
        --glass-blur: 10px;
        --glass-radius: 12px;
      }

      #theme-glass .glass-card {
        border-radius: 12px;
      }

      #theme-glass .glass-post-item {
        border-radius: 12px;
      }

      #theme-glass .glass-sidebar {
        border-radius: 12px;
      }

      #theme-glass .glass-nav {
        padding: 0.5rem 0.75rem;
      }

      #theme-glass .glass-btn {
        padding: 6px 12px;
        font-size: 13px;
      }

      #theme-glass .glass-float-btn {
        width: 36px;
        height: 36px;
      }

      /* ponytail: 移动端禁用 background-attachment:fixed（iOS Safari 严重掉帧元凶） */
      #theme-glass,
      .dark #theme-glass {
        background-attachment: scroll !important;
      }
    }

    /* ========== 平板适配 ========== */
    @media (min-width: 641px) and (max-width: 1023px) {
      #theme-glass .glass-card {
        border-radius: 14px;
      }
    }

    /* ========== 大屏适配 ========== */
    @media (min-width: 1280px) {
      #theme-glass {
        --glass-blur: 20px;
        --glass-radius: 20px;
      }
    }

    /* ========== 减少动画偏好 ========== */
    /* 位移/缩放类动画的降级版本：只做淡入 */
    @keyframes glass-reduced-fade {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @media (prefers-reduced-motion: reduce) {
      /* 为什么不用 animation-duration:0.01ms / transition-duration:0.01ms 一把梭：
         那只是把动画压成"瞬移"到终态 —— 位移本身没消失，只是从"看得见的移动"变成
         "瞬间跳变"，对前庭敏感用户反而更刺激；同时元素的状态变化失去可感知性
         （内容像凭空出现，用户不知道发生了什么）。
         正确做法：位移/缩放一律不做，只保留 opacity 淡变。
         注意：本文件是 JS 模板字符串，注释里不能出现反引号，也不能出现美元符号加左花括号。 */
      #theme-glass *,
      #theme-glass *::before,
      #theme-glass *::after {
        animation-duration: 0.01ms !important; /* 兜底：默认压掉一切动画（无位移） */
        animation-iteration-count: 1 !important;
        animation-delay: 0ms !important;
        transition-property: opacity !important; /* 过渡只留 opacity */
        transition-duration: 0.6s !important;
        transition-timing-function: linear !important;
      }

      /* 入场类动画显式降级为纯淡入 —— 关键帧里的 translateY 不再参与。
         选择器比上面的通配规则更具体，所以这里的 animation 简写会覆盖兜底规则 */
      #theme-glass #container-inner .glass-post-item,
      #theme-glass #container-inner .glass-card,
      #theme-glass .glass-scroll-card {
        animation: glass-reduced-fade 0.6s linear both !important;
      }

      /* 装饰性无限动画（旋转封面、进度光带扫动）直接停掉，而不是加速它 */
      #theme-glass .animate-spin-slow,
      #theme-glass .animate-pulse,
      #theme-glass .glass-route-progress > span {
        animation: none !important;
      }
    }

    /* ========== Liquid Glass 切换按钮 ========== */
    #theme-glass .liquid-glass-toggle {
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.25);
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(16px) saturate(180%);
      -webkit-backdrop-filter: blur(16px) saturate(180%);
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.08),
        inset 0 1px 1px rgba(255, 255, 255, 0.3),
        inset 0 -1px 1px rgba(0, 0, 0, 0.05);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    #theme-glass .liquid-glass-toggle::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, transparent 50%, rgba(255, 255, 255, 0.1) 100%);
      border-radius: 50%;
      pointer-events: none;
    }

    #theme-glass .liquid-glass-toggle:hover {
      transform: scale(1.08);
      box-shadow:
        0 8px 24px rgb(var(--glass-accent-rgb) / 0.15),
        inset 0 1px 1px rgba(255, 255, 255, 0.4),
        inset 0 -1px 1px rgba(0, 0, 0, 0.08);
      border-color: rgb(var(--glass-accent-rgb) / 0.3);
    }

    #theme-glass .liquid-glass-toggle:active {
      transform: scale(0.95);
    }

    #theme-glass .liquid-glass-toggle-inner {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      height: 100%;
      position: relative;
      z-index: 1;
    }

    .dark #theme-glass .liquid-glass-toggle {
      background: rgba(30, 30, 50, 0.5);
      border-color: rgba(255, 255, 255, 0.1);
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.3),
        inset 0 1px 1px rgba(255, 255, 255, 0.08),
        inset 0 -1px 1px rgba(0, 0, 0, 0.2);
    }

    .dark #theme-glass .liquid-glass-toggle::before {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, transparent 50%, rgba(255, 255, 255, 0.03) 100%);
    }

    .dark #theme-glass .liquid-glass-toggle:hover {
      box-shadow:
        0 8px 24px rgb(var(--glass-accent-rgb) / 0.2),
        inset 0 1px 1px rgba(255, 255, 255, 0.12),
        inset 0 -1px 1px rgba(0, 0, 0, 0.25);
      border-color: rgb(var(--glass-accent-rgb) / 0.25);
    }

    /* ========== Liquid Glass 卡片按钮（文章导航等） ========== */
    #theme-glass .liquid-glass-card {
      display: block;
      padding: 12px 16px;
      border-radius: 16px;
      border: 1px solid rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.15);
      backdrop-filter: blur(16px) saturate(180%);
      -webkit-backdrop-filter: blur(16px) saturate(180%);
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.06),
        inset 0 1px 1px rgba(255, 255, 255, 0.25);
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      text-decoration: none;
    }

    #theme-glass .liquid-glass-card::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, transparent 40%, transparent 60%, rgba(255, 255, 255, 0.05) 100%);
      border-radius: inherit;
      pointer-events: none;
      opacity: 0.8;
    }

    #theme-glass .liquid-glass-card:hover {
      transform: translateY(-2px);
      box-shadow:
        0 12px 32px rgb(var(--glass-accent-rgb) / 0.12),
        inset 0 1px 1px rgba(255, 255, 255, 0.35);
      border-color: rgb(var(--glass-accent-rgb) / 0.25);
    }

    .dark #theme-glass .liquid-glass-card {
      background: rgba(25, 25, 40, 0.5);
      border-color: rgba(255, 255, 255, 0.08);
      box-shadow:
        0 4px 16px rgba(0, 0, 0, 0.25),
        inset 0 1px 1px rgba(255, 255, 255, 0.05);
    }

    .dark #theme-glass .liquid-glass-card::before {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, transparent 40%, transparent 60%, rgba(255, 255, 255, 0.02) 100%);
    }

    .dark #theme-glass .liquid-glass-card:hover {
      box-shadow:
        0 12px 32px rgb(var(--glass-accent-rgb) / 0.15),
        inset 0 1px 1px rgba(255, 255, 255, 0.08);
      border-color: rgb(var(--glass-accent-rgb) / 0.2);
    }

    /* ========== Liquid Glass 按钮（阅读更多等） ========== */
    #theme-glass .liquid-glass-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 16px;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.2);
      backdrop-filter: blur(12px) saturate(180%);
      -webkit-backdrop-filter: blur(12px) saturate(180%);
    }

    #theme-glass .liquid-glass-btn::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, transparent 50%, rgba(255, 255, 255, 0.05) 100%);
      border-radius: inherit;
      pointer-events: none;
    }

    #theme-glass .liquid-glass-btn-surface {
      background: rgba(255, 255, 255, 0.15);
      color: #374151;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06), inset 0 1px 1px rgba(255, 255, 255, 0.25);
    }

    #theme-glass .liquid-glass-btn-blue {
      background: #000000;
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.25);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.35);
    }

    #theme-glass .liquid-glass-btn-blue::before {
      background: none;
    }

    #theme-glass .liquid-glass-btn:hover {
      transform: translateY(-1px) scale(1.02);
    }

    #theme-glass .liquid-glass-btn-surface:hover {
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1), inset 0 1px 1px rgba(255, 255, 255, 0.35);
      border-color: rgb(var(--glass-accent-rgb) / 0.25);
    }

    #theme-glass .liquid-glass-btn-blue:hover {
      background: #111111;
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.4);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.45);
    }

    .dark #theme-glass .liquid-glass-btn-surface {
      background: rgba(25, 25, 40, 0.5);
      color: #d1d5db;
      border-color: rgba(255, 255, 255, 0.08);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25), inset 0 1px 1px rgba(255, 255, 255, 0.05);
    }

    .dark #theme-glass .liquid-glass-btn-blue {
      background: #000000;
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.25);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
    }

    .dark #theme-glass .liquid-glass-btn-blue::before {
      background: none;
    }

    .dark #theme-glass .liquid-glass-btn-blue:hover {
      background: #1a1a1a;
      color: #ffffff;
      border-color: rgba(255, 255, 255, 0.4);
    }

    .dark #theme-glass .liquid-glass-btn::before {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.06) 0%, transparent 50%, rgba(255, 255, 255, 0.02) 100%);
    }

    /* ========== Liquid Glass 分享按钮 ========== */
    #theme-glass .liquid-glass-share button {
      background: rgba(255, 255, 255, 0.12) !important;
      backdrop-filter: blur(14px) saturate(180%);
      -webkit-backdrop-filter: blur(14px) saturate(180%);
      border: 1px solid rgba(255, 255, 255, 0.22) !important;
      box-shadow:
        0 2px 10px rgba(0, 0, 0, 0.06),
        inset 0 1px 1px rgba(255, 255, 255, 0.35),
        inset 0 -1px 1px rgba(0, 0, 0, 0.04);
      position: relative;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      overflow: visible !important;
    }

    #theme-glass .liquid-glass-share button::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, transparent 50%, rgba(255, 255, 255, 0.08) 100%);
      border-radius: 50%;
      pointer-events: none;
    }

    #theme-glass .liquid-glass-share button i {
      color: #6b7280 !important;
      position: relative;
      z-index: 1;
    }

    /* 覆盖 CSDN/掘金内联背景色 */
    #theme-glass .liquid-glass-share button > div[style*='background'] {
      background: transparent !important;
    }

    /* 微信二维码弹窗不受玻璃效果影响 */
    #theme-glass .liquid-glass-share button > div.absolute,
    #theme-glass .liquid-glass-share button #pop {
      background: white !important;
      backdrop-filter: none !important;
      -webkit-backdrop-filter: none !important;
      border: none !important;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15) !important;
    }

    #theme-glass .liquid-glass-share button:hover {
      transform: scale(1.12);
      background: rgba(255, 255, 255, 0.2) !important;
      box-shadow:
        0 4px 18px rgb(var(--glass-accent-rgb) / 0.12),
        inset 0 1px 1px rgba(255, 255, 255, 0.45),
        inset 0 -1px 1px rgba(0, 0, 0, 0.06);
      border-color: rgb(var(--glass-accent-rgb) / 0.28) !important;
    }

    #theme-glass .liquid-glass-share button:hover i {
      color: rgb(var(--glass-accent-strong-rgb)) !important;
    }

    #theme-glass .liquid-glass-share button:active {
      transform: scale(0.95);
    }

    .dark #theme-glass .liquid-glass-share button {
      background: rgba(30, 30, 50, 0.4) !important;
      border-color: rgba(255, 255, 255, 0.08) !important;
      box-shadow:
        0 2px 10px rgba(0, 0, 0, 0.25),
        inset 0 1px 1px rgba(255, 255, 255, 0.06),
        inset 0 -1px 1px rgba(0, 0, 0, 0.18);
    }

    .dark #theme-glass .liquid-glass-share button::before {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.06) 0%, transparent 50%, rgba(255, 255, 255, 0.02) 100%);
    }

    .dark #theme-glass .liquid-glass-share button i {
      color: #d1d5db !important;
    }

    .dark #theme-glass .liquid-glass-share button:hover {
      background: rgba(50, 50, 80, 0.5) !important;
      box-shadow:
        0 4px 18px rgb(var(--glass-accent-rgb) / 0.18),
        inset 0 1px 1px rgba(255, 255, 255, 0.1),
        inset 0 -1px 1px rgba(0, 0, 0, 0.22);
      border-color: rgb(var(--glass-accent-rgb) / 0.22) !important;
    }

    .dark #theme-glass .liquid-glass-share button:hover i {
      color: rgb(var(--glass-accent-alt-rgb)) !important;
    }

    /* ========== 列表排列切换按钮 ========== */
    #theme-glass .glass-layout-toggle {
      display: inline-flex;
      gap: 2px;
      padding: 3px;
      border-radius: 10px;
      background: var(--paper-inset);
      border: 1px solid var(--glass-border);
    }

    .dark #theme-glass .glass-layout-toggle {
      background: var(--paper-inset);
      border-color: var(--glass-border);
    }

    #theme-glass .glass-layout-btn {
      width: 28px;
      height: 28px;
      border: none;
      border-radius: 7px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      color: var(--ink-3);
      background: transparent;
      cursor: pointer;
      transition: color 0.14s var(--ease-soft), background-color 0.14s var(--ease-soft);
    }

    #theme-glass .glass-layout-btn:hover {
      color: var(--ink-1);
      background: transparent;
    }

    /* 选中 = 一个纸面小台阶 + 发丝线，不是纯黑方块 */
    #theme-glass .glass-layout-btn.active {
      background: var(--paper-bg-solid);
      color: var(--ink-1);
      box-shadow: 0 0 0 1px var(--glass-border);
    }

    .dark #theme-glass .glass-layout-btn {
      color: var(--ink-3);
    }

    .dark #theme-glass .glass-layout-btn.active {
      background: var(--paper-bg-solid);
      color: var(--ink-1);
      box-shadow: 0 0 0 1px var(--glass-border);
    }

    /* ========== 网格悬停展开布局：指针靠近的卡片展开、其余模糊 ========== */
    #theme-glass .glass-hover-grid .glass-post-item {
      position: relative;
      transition:
        transform 0.35s var(--ease-soft),
        filter 0.35s var(--ease-apple),
        opacity 0.35s var(--ease-apple),
        box-shadow 0.35s var(--ease-apple);
    }

    #theme-glass .glass-hover-grid .glass-post-item:hover {
      transform: translateY(-6px) scale(1.05);
      z-index: 10;
      box-shadow: 0 24px 48px -12px rgb(var(--glass-accent-rgb) / 0.32);
      border-color: rgb(var(--glass-accent-rgb) / 0.4);
    }

    #theme-glass .glass-hover-grid:has(.glass-post-item:hover) .glass-post-item:not(:hover) {
      filter: blur(10px) saturate(0.8);
      opacity: 0.42;
      transform: scale(0.97);
    }

    @media (hover: none) {
      #theme-glass .glass-hover-grid:has(.glass-post-item:hover) .glass-post-item:not(:hover) {
        filter: none;
        opacity: 1;
        transform: none;
      }
    }

    /* ========== 滚动容器（原版 scroll-container）==========
       外层面板不能带 backdrop-filter —— 会成为 backdrop root，
       内部卡片的透镜就采样不到页面背景，实时折射会失效 */
    #theme-glass .glass-scroll-container {
      position: relative;
      overflow: hidden;
      border-radius: 10px;
      border: 1px solid var(--glass-border);
      background: var(--paper-inset);
    }

    .dark #theme-glass .glass-scroll-container {
      border-color: var(--glass-border);
      background: var(--paper-inset);
    }

    #theme-glass .glass-scroll-head {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 16px 20px 6px;
      font-size: 14px;
      font-weight: 500;
      letter-spacing: 0;
      color: #5e554a;
    }


    .dark #theme-glass .glass-scroll-head {
      color: #9ca3af;
    }

    #theme-glass .glass-scroll-viewport {
      overflow-y: auto;
      overscroll-behavior: contain;
      scrollbar-width: none;
      -ms-overflow-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 8px 14px 14px;
    }

    #theme-glass .glass-scroll-viewport::-webkit-scrollbar {
      display: none;
    }

    #theme-glass .glass-scroll-card {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 3px;
      width: 100%;
      padding: 13px 18px;
      border-radius: 14px;
      border: 1px solid var(--glass-border);
      background: var(--paper-inset);
      backdrop-filter: blur(6px) saturate(150%);
      -webkit-backdrop-filter: blur(3px) saturate(150%);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05), inset 0 1px 1px rgba(255, 255, 255, 0.25);
      text-align: left;
      cursor: pointer;
      transition: transform 0.3s var(--ease-apple), box-shadow 0.3s var(--ease-apple), border-color 0.3s var(--ease-apple);
    }

    #theme-glass .glass-scroll-card:hover {
      transform: scale(1.015);
      border-color: rgb(var(--glass-accent-rgb) / 0.35);
      box-shadow: 0 8px 22px rgb(var(--glass-accent-rgb) / 0.15), inset 0 1px 1px rgba(255, 255, 255, 0.3);
    }

    #theme-glass .glass-scroll-card-title {
      font-size: 14px;
      font-weight: 600;
      color: #374151;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 100%;
    }

    #theme-glass .glass-scroll-card-subtitle {
      font-size: 12px;
      color: #6b7280;
    }

    #theme-glass .glass-scroll-card-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 2px;
      font-size: 12px;
      color: rgb(var(--glass-accent-strong-rgb));
    }

    #theme-glass .glass-scroll-card-link i {
      font-size: 10px;
      transition: transform 0.25s var(--ease-apple);
    }

    #theme-glass .glass-scroll-card:hover .glass-scroll-card-link i {
      transform: translateX(3px);
    }

    .dark #theme-glass .glass-scroll-card {
      border-color: var(--glass-border);
      background: var(--paper-bg-solid);
      box-shadow: none;
    }

    .dark #theme-glass .glass-scroll-card-title {
      color: #e5e7eb;
    }

    .dark #theme-glass .glass-scroll-card-subtitle {
      color: #9ca3af;
    }

    .dark #theme-glass .glass-scroll-card-link {
      color: rgb(var(--glass-accent-alt-rgb));
    }

    /* ========== 路由切换过渡 + 内容入场 ========== */
    /* 顶部进度光带：切换时扫过一道 accent 光 */
    #theme-glass .glass-route-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      z-index: 60;
      overflow: hidden;
      opacity: 0;
      pointer-events: none;
      transition: opacity 200ms var(--ease-apple);
    }

    body[data-glass-route='leaving'] #theme-glass .glass-route-progress {
      opacity: 1;
    }

    #theme-glass .glass-route-progress > span {
      display: block;
      height: 100%;
      width: 32%;
      background: rgb(var(--glass-accent-rgb));
      animation: glass-progress 900ms var(--ease-apple) infinite;
    }

    .dark #theme-glass .glass-route-progress > span {
      background: rgb(var(--glass-accent-rgb));
    }

    @keyframes glass-progress {
      from { transform: translateX(-110%); }
      to { transform: translateX(420%); }
    }

    /* 离开：内容整体淡出。淡出 #wrapper 而不是 #container-inner —— 左右侧栏是
       后者的兄弟节点，只淡出中间会显得割裂。
       只动 opacity：这里加 transform 会成为 fixed 后代的包含块，把目录抽屉/悬浮按钮带偏 */
    body[data-glass-route='leaving'] #theme-glass #wrapper {
      opacity: 0.28;
      transition: opacity 160ms var(--ease-apple);
    }

    /* 入场：卡片错落上浮（位移加在卡片这一级，安全）。
       只作用于中栏 #container-inner —— 右侧栏卡片和悬浮 MusicPlayer 都在它之外，
       页面切换时不该跟着抖 */
    @keyframes glass-enter {
      from { opacity: 0; transform: translateY(12px); }
      to { opacity: 1; transform: none; }
    }

    body[data-glass-route='entering'] #theme-glass #container-inner .glass-post-item,
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-card {
      animation: glass-enter 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    body[data-glass-route='entering'] #theme-glass #container-inner .glass-post-item:nth-child(2),
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-card:nth-child(2) { animation-delay: 45ms; }
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-post-item:nth-child(3),
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-card:nth-child(3) { animation-delay: 90ms; }
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-post-item:nth-child(4),
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-card:nth-child(4) { animation-delay: 135ms; }
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-post-item:nth-child(n + 5),
    body[data-glass-route='entering'] #theme-glass #container-inner .glass-card:nth-child(n + 5) { animation-delay: 180ms; }

    /* ========== MusicPlayer 音量条 ========== */
    /* 点（thumb）前面的已填充段改成近黑。原生 range 没有"已填充段"，
       用渐变按 --vol 切出前后两段 */
    #theme-glass .music-volume {
      background: linear-gradient(
        to right,
        #111827 0%,
        #111827 var(--vol),
        rgba(0, 0, 0, 0.12) var(--vol),
        rgba(0, 0, 0, 0.12) 100%
      );
    }

    .dark #theme-glass .music-volume {
      background: linear-gradient(
        to right,
        #f3f4f6 0%,
        #f3f4f6 var(--vol),
        rgba(255, 255, 255, 0.16) var(--vol),
        rgba(255, 255, 255, 0.16) 100%
      );
    }

    /* ========== 抽屉/列表丝滑展开：interpolate-size ========== */
    /* interpolate-size 让 height 能在 0 与 auto 之间插值 —— 这是它的核心用途。
       没有它时 height:auto 不可动画，展开只能靠 max-height 猜一个大值（时序会假）。
       不支持的浏览器里高度直接跳变，属于纯增强、无副作用。 */
    :root {
      interpolate-size: allow-keywords;
    }

    #theme-glass .music-playlist-wrap {
      height: 0;
      overflow: hidden;
      transition: height 0.32s var(--ease-apple);
    }

    #theme-glass .music-playlist-wrap.is-open {
      height: auto;
    }

    /* ========== 消除布局跳动：scrollbar-gutter ========== */
    /* 短页面 ↔ 长页面切换时滚动条出现/消失会让整页横向抖一下。
       stable = 始终预留槽位（只留一侧，不用 both-edges） */
    html {
      scrollbar-gutter: stable;
    }

    /* ========== Firefox 玻璃降级 ========== */
    /* Firefox 不支持 backdrop-filter 的 url() 形式，而且会**把整条声明丢弃** ——
       连模糊都没了，玻璃只剩一层很淡的底色，看起来是一片死灰。
       Firefox 无法采样元素背后的内容，所以折射做不到；这里换成它支持的 blur()
       降级，至少保住磨砂观感。
       用 html.is-firefox 而不是 @supports：Firefox 对 url() 会误报支持。 */
    html.is-firefox #theme-glass .glass-card,
    html.is-firefox #theme-glass .glass-post-item,
    html.is-firefox #theme-glass .glass-sidebar,
    html.is-firefox #theme-glass .algolia-glass-card,
    html.is-firefox #theme-glass .glass-scroll-card {
      backdrop-filter: blur(var(--glass-blur)) saturate(1.35);
      -webkit-backdrop-filter: blur(var(--glass-blur)) saturate(1.35);
    }

    ${themeConsoleStyle('Glass', CONFIG, { rootId: 'theme-glass' })}
  `}</style>
}

export { Style }
