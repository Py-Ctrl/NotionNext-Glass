// @ts-nocheck
'use client'

/**
 * GlassButton —— 移植自 LiquidGlass-Vue / GlassButton.vue（MIT）。
 *
 * 上游的玻璃由 GlassLayer(WebGL) 画；这里换成主题自己的 CSS 玻璃：
 * 半透明纸面 + blur + 1px 亮边 + 内侧高光，按下时整块轻微内陷。
 * 按钮很小，不值得挂 SVG 透镜（每帧一次 backdrop 采样），而且按钮常嵌在
 * 已经带 backdrop-filter 的卡片里 —— 祖先会成为 backdrop root，内层折射本来也失效。
 *
 * 尺寸沿用上游：sm 32 / md 40 / lg 48；圆角 pill。
 * 兼容旧调用方式（label / onTap / width / height），避免一次改爆调用点。
 */
const SIZES = {
  sm: 'h-8 gap-1.5 px-4 text-[13px]',
  md: 'h-10 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2 px-6 text-[15px]'
}

const GlassButton = ({
  children,
  label,
  size = 'md',
  variant = 'clear', // clear | tinted
  iconStart,
  iconEnd,
  iconPosition = 'end',
  className = '',
  type = 'button',
  disabled = false,
  onClick,
  // ---- 旧接口 ----
  onTap,
  btnStyle,
  width,
  height,
  fallbackClassName = '',
  ...rest
}) => {
  const text = children ?? label
  const handle = onClick || onTap
  const tinted = variant === 'tinted' || btnStyle === 'blue'

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={handle}
      style={{ width, height }}
      {...rest}
      className={`g-btn ${SIZES[size] || SIZES.md} ${tinted ? 'g-btn-tinted' : ''} ${fallbackClassName} ${className}`}>
      {iconStart && <span className='g-btn-icon'>{iconStart}</span>}
      {text}
      {iconEnd && iconPosition === 'end' && <span className='g-btn-icon'>{iconEnd}</span>}
    </button>
  )
}

export default GlassButton
