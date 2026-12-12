import { useMemo } from 'react'
import { useLensBackdrop } from './useLensBackdrop'

/**
 * GlassCard —— 从 LiquidGlass-Vue 的 GlassCard 移植过来的玻璃面（React 版）。
 *
 * ## 上游是怎么做出那种质感的
 * 1. `bendMode: 'bezel'`：折射只发生在很窄的一圈边缘上，且剖面是"斜切"的，
 *    所以边缘像被削了一刀，玻璃有厚度；中间是磨砂面（frostMix）。
 * 2. `dispersion`：RGB 三通道的位移量不同，边缘带极轻的色散（不是彩虹，是色边）。
 * 3. 四层光学叠加：rimShine（边缘镜面高光）、rim（边缘亮线）、inner（内侧暗边，
 *    制造厚度阴影）、mirror（反射周围画面的上沿）。
 * 4. `saturation 1.5` + 低模糊 + tint 0.62，让透过来的颜色比原始画面更"浓"一点。
 *
 * ## 这里移植了哪部分
 * - 折射：仍然交给本项目的 SVG 透镜（它折射的是**真实页面**，包括卡片下面的文字
 *   和其他卡片）。上游用 WebGL2 + 自己把 DOM 重画成纹理，那是另一套代价，
 *   在 Next.js 页面里没必要重复实现。
 * - bezel / rim / inner / mirror / dispersion 的视觉层次：用 CSS 层叠还原。
 *   这几层都是纯合成，不采样、不跑滤镜，成本接近 0。
 * - 光学数值按上游 GlassCard 的 CARD_OPTICS 对齐（见 DEFAULT_OPTICS）。
 *
 * ## 为什么边缘那圈要不透明一点
 * 上游的折射靠 WebGL 采样截图纹理，可以把整块面板都做出折射；
 * SVG 透镜只能在"边缘带"做位移（中间位移为 0），所以中间的磨砂感必须由
 * background + 内阴影来给，否则面板中间会显得又空又平。
 */

// 与上游 CARD_OPTICS 对齐的默认值（0..1 / px）
const DEFAULT_OPTICS = {
  // 折射带：上游 bendDepth 0.34 × bendCurve 12 换算到 SVG 透镜的
  // refractionHeight / maxMag（16/32 是原版 scroll-container 的值）
  refractionHeight: 18,
  maxMag: 38,
  // frostEdge / frostMix：边缘的磨砂强度 → CSS blur 的附加量
  blur: 6,
  saturate: 1.5,
  // 玻璃本身的染色
  tint: 0.16,
  tintColor: '250, 246, 239',
  // 边缘光学（CSS 层）
  borderAlpha: 0.5,
  borderWidth: 0.95,
  rimShine: 0.92,
  rim: 0.85,
  inner: 0.55,
  mirror: 1.15
}

/**
 * @param {object}  props
 * @param {string}  props.as        语义标签（默认 div）
 * @param {string}  props.className 额外类名（布局用，不参与玻璃样式）
 * @param {object}  props.optics    覆盖默认光学参数
 * @param {boolean} props.lens      是否挂 SVG 透镜（默认 true）
 */
const GlassCard = ({
  as: Tag = 'div',
  className = '',
  optics,
  lens = true,
  style,
  children,
  ...rest
}) => {
  const o = useMemo(() => ({ ...DEFAULT_OPTICS, ...(optics || {}) }), [optics])
  const { elRef, style: lensStyle } = useLensBackdrop({
    refractionHeight: o.refractionHeight,
    maxMag: o.maxMag,
    blur: o.blur,
    saturate: o.saturate
  })

  const vars = {
    '--gc-tint': o.tintColor,
    '--gc-tint-a': o.tint,
    '--gc-border-a': o.borderAlpha,
    '--gc-border-w': `${o.borderWidth}px`,
    '--gc-rim-shine': o.rimShine,
    '--gc-rim': o.rim,
    '--gc-inner': o.inner,
    '--gc-mirror': o.mirror
  }

  return (
    <Tag
      ref={lens ? elRef : undefined}
      className={`gc-card ${className}`}
      style={{ ...vars, ...((lens && lensStyle) || {}), ...(style || {}) }}
      {...rest}>
      {/* 折射：边缘一圈的位移由 SVG 透镜给；这两层只是光学叠加 */}
      <span className='gc-rim' aria-hidden='true' />
      <span className='gc-inner' aria-hidden='true' />
      <span className='gc-mirror' aria-hidden='true' />
      {children}
    </Tag>
  )
}

export default GlassCard
