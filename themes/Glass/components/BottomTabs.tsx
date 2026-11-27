// @ts-nocheck
'use client'

import * as React from 'react'
import { useRouter } from 'next/router'
import { useGlobal } from '@/lib/global'
import { siteConfig } from '@/lib/config'
import { generateCapsuleLensMap, generateDispersedLensMaps } from './capsuleLensMap'
import { getIconPath } from './iconMap'
import SmartLink from '@/components/SmartLink'
import CONFIG from '../config'

// SVG 透镜底栏（backdrop-filter: url(#feDisplacementMap)，折射真实页面内容）。
// 仅 Chromium 支持 url() 引用 SVG filter；Safari/Firefox 回退到 CSS 玻璃底栏。
// 容器玻璃参数为长期调校值（blur 1.4 / band 18 / mag 14 / saturate 1.35），
// 指示器按压 ramp 1:1 对齐原版 liquid-glass（含 Goose 版 liquid-glass.js）：
//   lens(10dp*p, 14dp*p) + 色散(chromaticAberration) + 0.5dp 描边高光 + 外阴影/内阴影，
//   表面全透明（静止仅 10% 暗化层）；蓝色 = 选中 tab 图标+文字直接染 accent
//   （原版 fgTexture tint 掩膜，指示器 backdrop 采样固定文字层 → 折射里带蓝）。
const SVG_LENS_ENABLED = true
// 容器透镜环带宽度（px）与最大位移（px）
const LENS_REFRACTION_H = 18
const LENS_MAX_MAG = 14
// 指示器透镜：原版 lens(refractionHeight 10dp, refractionAmount -14dp)，随按压 ramp。
// 只折射边缘环带，胶囊内部原样透出背景（参考图里指示器中间是干净的一块）。
// dp 值按 GLASS_H/56 换算成当前尺寸下的 px（桌面端底栏更大）
const IND_REFRACTION_DP = 10
const IND_AMOUNT_DP = 14
// 色散（原版 chromaticAberration = true）：位移向量整体乘 dispersionIntensity
//   I = (cx*cy)/(hx*hy)（cx/cy 为元素内坐标，hx/hy 为半宽半高）
//   胶囊两端 |I|→1 时红蓝分离最大 → 参考图里"指示器最左右两端发虚、带彩虹边"
const IND_DISPERSION = 1
// 原版 7 抽样色散（RoundedRectRefractionWithDispersionShaderString，ROYGBV + purple）：
//   采样位置 = refractedScreen + dispersedOffset × f，f ∈ {1, 2/3, 1/3, 0, -1/3, -2/3, -1}
//   refractedScreen 已含基础折射位移 → 第 k 张位移图的向量 = base × (1 + I × f_k)
//   通道加权（每通道权重和 = 1）：
//     R = (t0 + t1 + t2)/3.5 + t6/7
//     G = t1/7 + (t2 + t3 + t4)/3.5
//     B = (t4 + t5 + t6)/3
// 每个通道都是 3 个不同偏移抽样的平均 —— 这才是两端"发虚"（不只是错位）的来源。
// 注意 blue 抽样（f = -2/3）原版只取 B 通道，G 权重为 0（否则绿通道总和 > 1，整体偏绿）
const DISP_TAPS = [
  { f: 1, w: [1 / 3.5, 0, 0] }, // red
  { f: 2 / 3, w: [1 / 3.5, 1 / 7, 0] }, // orange
  { f: 1 / 3, w: [1 / 3.5, 1 / 3.5, 0] }, // yellow
  { f: 0, w: [0, 1 / 3.5, 0] }, // green
  { f: -1 / 3, w: [0, 1 / 3.5, 1 / 3] }, // cyan
  { f: -2 / 3, w: [0, 0, 1 / 3] }, // blue
  { f: -1, w: [1 / 7, 0, 1 / 3] } // purple
]
// 色散位移图的光栅分辨率倍率：位移场平滑，降采样只是换更粗的采样网格，
// 编码值仍是「元素 px」单位，feImage 拉伸铺满元素后视觉无损，光栅像素数降到 1/4
const IND_MAP_RASTER_SCALE = 0.5
// 固定标签层的容器级缩放：原版 containerScale = 1 + 16dp / containerW * pressProgress
const IND_CONTAINER_GROW_DP = 16
// 内部位移下限（占 maxMag 比例）：容器专用 —— 底栏中间会留出一块 40px 高完全
// 不动、形状像空心椭圆的死角（tab 文字正好整块落在里面）。0.25 让中间保留
// 3.5px 位移：整块玻璃都在折射，且剖面两端斜率为 0，不会出现接缝或折痕。
const LENS_FLOOR = 0.25
// 强调色：纸与墨 · 赤陶（与 style.js / config.js 的 --glass-accent 一致）
// 之前这里是原版的 #0088FF 蓝色，换配色后底栏选中态会和整站冲突。
const ACCENT_LIGHT = '#241d17'
const ACCENT_DARK = '#f0e9de'

// --- 性能开关 ---
// 容器位移图降采样倍率（位移场平滑，降采样视觉无损）
const LENS_MAP_RASTER_SCALE = 0.5
// 低端设备 / 减少动画偏好：直接走 CSS 回退分支
const LENS_LOW_END_MEMORY = 2
const LENS_LOW_END_CORES = 2

/** 设备是否适合常驻 SVG 透镜（touchEnabled 来自 LIQUID_LENS_TOUCH 配置） */
function lensDeviceOk(touchEnabled) {
  if (typeof window === 'undefined') return false
  try {
    const mm = window.matchMedia
    if (mm && mm('(prefers-reduced-motion: reduce)').matches) return false
    if (mm && mm('(hover: none)').matches && !touchEnabled) return false
    const mem = navigator.deviceMemory
    if (typeof mem === 'number' && mem > 0 && mem <= LENS_LOW_END_MEMORY) return false
    const cores = navigator.hardwareConcurrency
    if (typeof cores === 'number' && cores > 0 && cores <= LENS_LOW_END_CORES) return false
  } catch (e) {
    // 探测失败不拦，宁可开着
  }
  return true
}

// 静止态几何要在首帧绘制前写好（否则指示器会先闪在错误槽位）；
// useLayoutEffect 在服务端渲染会告警，按环境二选一
const useLayoutSync = typeof window === 'undefined' ? React.useEffect : React.useLayoutEffect

// --- 长按折射弹簧（原版 InteractiveHighlight.kt spring(0.5f, 300f)） ---
const SPRING_K = 300
const SPRING_ZETA = 0.5
const SPRING_OMEGA_N = Math.sqrt(SPRING_K)
const SPRING_OMEGA_D = SPRING_OMEGA_N * Math.sqrt(1 - SPRING_ZETA * SPRING_ZETA)
const SPRING_THRESHOLD = 0.003
// 指示器几何缩放用另一条弹簧（原版 DampedDragAnimation scaleX: spring k=250, ζ=0.6），
// 与 pressProgress（临界阻尼 ωn=√1000）分开 —— 缩放会轻微过冲，折射/高光则快速收束
const SCALE_K = 250
const SCALE_ZETA = 0.6
const SCALE_OMEGA_N = Math.sqrt(SCALE_K)
const SCALE_OMEGA_D = SCALE_OMEGA_N * Math.sqrt(1 - SCALE_ZETA * SCALE_ZETA)
// scaleY 用独立弹簧（原版 DampedDragAnimation scaleY: spring k=250, ζ=0.7，比 X 收敛更快）
const SCALE_Y_K = 250
const SCALE_Y_ZETA = 0.7
const SCALE_Y_OMEGA_N = Math.sqrt(SCALE_Y_K)
const SCALE_Y_OMEGA_D = SCALE_Y_OMEGA_N * Math.sqrt(1 - SCALE_Y_ZETA * SCALE_Y_ZETA)

// --- 拖拽形变（原版 DampedDragAnimation.kt layerBlock）---
//   vel = smoothedVelocity / 50
//   scaleX /= 1 - clamp(vel * 0.75, ±0.2)   顺向拉长
//   scaleY *= 1 - clamp(vel * 0.25, ±0.2)   垂直收窄
// 快速拖拽时指示器被拉长、松手后随速度弹簧归零弹回
const VELOCITY_DIVISOR = 50
const VEL_GAIN_X = 0.75
const VEL_GAIN_Y = 0.25
const VEL_CLAMP = 0.2
const VEL_K = 300
const VEL_ZETA = 0.5
const VEL_OMEGA_N = Math.sqrt(VEL_K)
const VEL_OMEGA_D = VEL_OMEGA_N * Math.sqrt(1 - VEL_ZETA * VEL_ZETA)
// 指示器长按放大倍数。原版 pressedScale = 78/56 ≈ 1.393，这里调到 1.5（超出底栏更明显）
const IND_PRESSED_SCALE = 1.5

/** 通用弹簧步进（springStep1D / springStepScale 的泛化版） */
function springStepCfg(current, velocity, target, dt, zeta, omegaN, omegaD) {
  const x0 = current - target
  const v0 = velocity
  const decay = Math.exp(-zeta * omegaN * dt)
  const cosWd = Math.cos(omegaD * dt)
  const sinWd = Math.sin(omegaD * dt)
  const b0 = (v0 + zeta * omegaN * x0) / omegaD
  const offset = x0 * decay * cosWd + b0 * decay * sinWd
  const newVel =
    -zeta * omegaN * offset +
    decay * (-x0 * omegaD * sinWd + b0 * omegaD * cosWd)
  return { current: target + offset, velocity: newVel }
}

function springStep1D(current, velocity, target, dt) {
  return springStepCfg(current, velocity, target, dt, SPRING_ZETA, SPRING_OMEGA_N, SPRING_OMEGA_D)
}

function springStepScale(current, velocity, target, dt) {
  return springStepCfg(current, velocity, target, dt, SCALE_ZETA, SCALE_OMEGA_N, SCALE_OMEGA_D)
}

function springStepScaleY(current, velocity, target, dt) {
  return springStepCfg(current, velocity, target, dt, SCALE_Y_ZETA, SCALE_Y_OMEGA_N, SCALE_Y_OMEGA_D)
}

function springStepVel(current, velocity, target, dt) {
  return springStepCfg(current, velocity, target, dt, VEL_ZETA, VEL_OMEGA_N, VEL_OMEGA_D)
}

/** 由平滑速度导出 X/Y 形变系数（原版 layerBlock 的两行） */
function stretchFactors(smoothedVel) {
  const v = smoothedVel / VELOCITY_DIVISOR
  const velX = Math.max(-VEL_CLAMP, Math.min(VEL_CLAMP, v * VEL_GAIN_X))
  const velY = Math.max(-VEL_CLAMP, Math.min(VEL_CLAMP, v * VEL_GAIN_Y))
  return { velX, velY }
}

const BottomTabs = (props) => {
  const { isDarkMode, locale } = useGlobal()
  const { customMenu, customNav } = props
  const router = useRouter()
  const routerRef = React.useRef(router)
  const containerRef = React.useRef(null)
  const tabsRef = React.useRef([])
  // SVG 透镜分支的透镜底栏
  const glassRef = React.useRef(null)
  const indicatorRef = React.useRef(null)
  const indXRef = React.useRef(0)
  const suppressClickUntilRef = React.useRef(0)
  // SVG filter 元素引用：按帧更新位移强度 / 位移图尺寸
  const indMapImgRefs = React.useRef([])
  const indDispRefs = React.useRef([])
  const indDimRef = React.useRef(null)
  const indDarkRef = React.useRef(null)
  const indHiRef = React.useRef(null)
  // 固定标签层：随按压做容器级缩放（原版 containerScale）
  const textLayerRef = React.useRef(null)
  // 蓝色文字层：整层都画成 accent，再被指示器的胶囊形状裁切（原版 accentColor tint 掩膜）。
  // blueLayerRef = 裁剪框（clip-path 逐帧跟随指示器胶囊）；blueScaleRef = 内容层（跟随 containerScale）
  const blueLayerRef = React.useRef(null)
  const blueScaleRef = React.useRef(null)
  // applyFrame 必须读到最新几何值：useCallback([]) 会捕获首帧（isDesktop=false、
  // canvasW 初值）的尺寸，按压/路由动画落定后会把指示器写回错误的小尺寸
  const geoRef = React.useRef(null)
  // sc/sv = scaleX 弹簧；scY/svY = scaleY 弹簧；vel/velV = 平滑拖拽速度弹簧（fraction/s）
  const pressRef = React.useRef({ progress: 0, velocity: 0, target: 0, sc: 1, sv: 0, scTarget: 1, scY: 1, svY: 0, scYTarget: 1, vel: 0, velV: 0, velTarget: 0, px: 0, pv: 0, pxTarget: 0, raf: 0, last: 0, pointerId: null, startX: 0, startY: 0, indX0: 0, dragging: false, release: null, move: null, dragVel: 0, dragRaf: 0 })
  // applyFrame 的 DOM 写入缓存：值没变就不写（拖动时几何恒定，可省掉每帧样式失效）
  const frameCacheRef = React.useRef({ w: 0, h: 0, left: NaN, top: NaN, tx: NaN, shadow: null, mapW: 0, mapH: 0, dispScale: null, clip: null })
  const [canvasW, setCanvasW] = React.useState(380)
  const [svgLens, setSvgLens] = React.useState(false)
  const [subMenuOpen, setSubMenuOpen] = React.useState(null)
  const subMenuOpenRef = React.useRef(null)
  const subMenuRef = React.useRef(null)
  const [isDesktop, setIsDesktop] = React.useState(false)

  // 使用 UA 检测桌面端，避免 DevTools 改变窗口宽度导致误判
  React.useEffect(() => {
    const ua = navigator.userAgent || ''
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua)
    setIsDesktop(!isMobile)
  }, [])

  // 响应式尺寸：按视口宽度连续缩放，不再是"桌面 76 / 移动 64"两档死值。
  // 换尺寸会重建透镜位移图，所以和 canvasW 一样走 120ms 防抖，避免拖窗口时
  // 每帧重新光栅。
  const [uiScale, setUiScale] = React.useState(1)
  React.useEffect(() => {
    let timer = 0
    const compute = () =>
      isDesktop
        ? Math.min(1.3, Math.max(1, window.innerWidth / 1440))
        : Math.min(1.15, Math.max(0.9, window.innerWidth / 390))
    const update = () => {
      if (timer) clearTimeout(timer)
      timer = window.setTimeout(() => setUiScale(compute()), 120)
    }
    setUiScale(compute())
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('resize', update)
      if (timer) clearTimeout(timer)
    }
  }, [isDesktop])

  // 底栏只压字与图标，不改容器几何：CONTAINER_H/GLASS_H 是透镜位移图的输入，
  // 动它要重算整张折射图，容易把标签挤到胶囊外面。19px 图标 + 11px 常规字重
  // 已经把这条玻璃带的视觉重量压下来了。
  const CONTAINER_H = Math.round((isDesktop ? 76 : 64) * uiScale)
  const GLASS_H = Math.round((isDesktop ? 68 : 56) * uiScale)
  const GLASS_PAD = (CONTAINER_H - GLASS_H) / 2
  const TAB_WIDTH = Math.round((isDesktop ? 88 : 72) * uiScale)
  const ICON_SIZE = Math.round((isDesktop ? 19 : 18) * uiScale)
  const FONT_SIZE = Math.round((isDesktop ? 11 : 10) * uiScale)

  React.useEffect(() => { routerRef.current = router }, [router])
  React.useEffect(() => { subMenuOpenRef.current = subMenuOpen }, [subMenuOpen])

  const menuItems = React.useMemo(() => {
    const defaults = []
    if (siteConfig('LIQUID_MENU_CATEGORY', null, CONFIG) !== false) {
      defaults.push({ name: locale.COMMON.CATEGORY, href: '/category', icon: 'fa-folder', subMenus: [] })
    }
    if (siteConfig('LIQUID_MENU_TAG', null, CONFIG) !== false) {
      defaults.push({ name: locale.COMMON.TAGS, href: '/tag', icon: 'fa-tag', subMenus: [] })
    }
    if (siteConfig('LIQUID_MENU_ARCHIVE', null, CONFIG) !== false) {
      defaults.push({ name: locale.COMMON.ARCHIVE || '归档', href: '/archive', icon: 'fa-archive', subMenus: [] })
    }
    let links = [
      { name: locale.NAV?.HOME || '首页', href: '/', icon: 'fa-house', subMenus: [] },
      ...defaults
    ]
    // 自定义 Menu 追加在默认 tab 之后，与主题内 MenuList 的语义一致。
    // 早前这里是整体替换：Notion 里出现任意一个 Menu 页面，首页/分类/标签/归档
    // 就会全部消失，只剩新增的那一个。开启 CUSTOM_MENU 时由 Menu 取代
    // Page 类型的 customNav（两者同时追加会重复），未开启则沿用 customNav。
    if (siteConfig('CUSTOM_MENU') && customMenu && customMenu.length > 0) {
      links = links.concat(customMenu.filter(m => m && m.show !== false))
    } else if (customNav) {
      links = links.concat(customNav.filter(n => n && n.show !== false))
    }
    return links
  }, [customMenu, customNav, locale])

  const tabs = React.useMemo(() => menuItems.map(item => {
    let cleanSubMenus = []
    if (Array.isArray(item.subMenus)) {
      cleanSubMenus = item.subMenus.map(s => ({
        name: s?.name || s?.title || '',
        href: s?.href || s?.slug || '/',
        icon: typeof s?.icon === 'string' ? s.icon : ''
      }))
    }
    return {
      icon: getIconPath(item.icon),
      label: typeof item.name === 'string' ? item.name : (typeof item.title === 'string' ? item.title : (item.label || '')),
      href: item.href || item.url || item.slug || '/',
      subMenus: cleanSubMenus
    }
  }), [menuItems])
  tabsRef.current = tabs

  const activeTab = React.useMemo(() => {
    let idx = 0
    tabs.forEach((t, i) => {
      if (t.href !== '/' && router.asPath.startsWith(t.href)) idx = i
      else if (t.href === '/' && router.asPath === '/') idx = i
    })
    return idx
  }, [router.asPath, tabs])

  // 尺寸测量做防抖：拖拽窗口时 ResizeObserver 每帧触发，位移图会被反复重光栅
  // （模块缓存按尺寸精确命中不了）。停手 120ms 后再更新一次，避免几十次无效光栅
  React.useEffect(() => {
    if (!containerRef.current) return
    let timer = 0
    let last = -1
    const updateWidth = () => {
      if (!containerRef.current) return
      const w = containerRef.current.offsetWidth
      if (w === last) return
      last = w
      if (timer) clearTimeout(timer)
      timer = window.setTimeout(() => setCanvasW(w), 120)
    }
    const w0 = containerRef.current.offsetWidth
    last = w0
    setCanvasW(w0)
    const observer = new ResizeObserver(updateWidth)
    observer.observe(containerRef.current)
    return () => {
      if (timer) clearTimeout(timer)
      observer.disconnect()
    }
    // svgLens 切换会更换承载 containerRef 的 DOM 节点，需重新挂载 observer
  }, [svgLens])

  // 检测 backdrop-filter: url(#svgFilter) 支持（仅 Chromium）+ 设备分级
  React.useEffect(() => {
    try {
      const touchEnabled = siteConfig('LIQUID_LENS_TOUCH', true, CONFIG)
      if (SVG_LENS_ENABLED && lensDeviceOk(touchEnabled) && typeof CSS !== 'undefined' && CSS.supports) {
        // 用最朴素 #probe 探测：带具体长 id 的 value 在移动端 Chromium 的 CSS.supports
        // 中可能返回 false（误判为不支持 → 永远回退 CSS 模糊）
        setSvgLens(CSS.supports('backdrop-filter', 'url(#probe)'))
      } else {
        setSvgLens(false)
      }
    } catch (e) {
      setSvgLens(false)
    }
  }, [])

  // 位移图只随几何尺寸变化重建（Canvas2D 光栅，客户端才有 DOM canvas）
  const indW = tabs.length > 0 ? (canvasW - 2 * GLASS_PAD) / tabs.length : 0
  // 容器位移图：静止也在用（底栏玻璃本体），挂载即建。模块级缓存让 resize /
  // 路由切换 / 重挂载复用同一张图，不重复光栅
  const lensMap = React.useMemo(
    () =>
      svgLens
        ? generateCapsuleLensMap(canvasW, CONTAINER_H, LENS_REFRACTION_H, LENS_MAX_MAG, LENS_FLOOR, LENS_MAP_RASTER_SCALE)
        : '',
    [svgLens, canvasW, CONTAINER_H]
  )
  const lensFilterId = React.useMemo(
    () => `liquid-tabs-lens-${Math.round(canvasW)}-${CONTAINER_H}`,
    [canvasW, CONTAINER_H]
  )
  // 指示器透镜参数：原版 dp 值按当前 GLASS_H 等比换算
  const indRefH = (IND_REFRACTION_DP * GLASS_H) / 56
  const indMag = (IND_AMOUNT_DP * GLASS_H) / 56
  const indFilterId = React.useMemo(
    () => `liquid-tabs-ind-${Math.round(indW)}-${Math.round(GLASS_H)}`,
    [indW, GLASS_H]
  )
  const indMapsKey = `${Math.round(indW)}x${Math.round(GLASS_H)}`
  // 滤镜 id / 几何 key 都放进 ref：syncIndFilter 是稳定回调，按压逐帧调用时
  // 不能依赖闭包里的旧 id
  const indFilterIdRef = React.useRef('')
  const indMapsKeyRef = React.useRef('')
  const indMapsDomKeyRef = React.useRef('')
  indFilterIdRef.current = indFilterId
  indMapsKeyRef.current = indMapsKey
  geoRef.current = { indW, GLASS_H, GLASS_PAD, CONTAINER_H, canvasW, indMag }

  // --- 指示器位移图：懒加载 ---
  // 7 张色散图只在按压时才需要（静止 scale = 0，原版静止零折射），所以不在首屏
  // 生成：等页面空闲（或鼠标靠近 / 首次按下底栏）才光栅 + 预解码。
  // 首屏与路由切换完全不付这笔开销。
  const [indMaps, setIndMaps] = React.useState(null)
  const indMapsRef = React.useRef({ key: '', ready: false, building: false })
  const ensureIndMaps = React.useCallback(() => {
    if (!svgLens || indW <= 4) return
    const st = indMapsRef.current
    if (st.key === indMapsKey && (st.ready || st.building)) return
    st.key = indMapsKey
    st.ready = false
    st.building = true
    const taps = generateDispersedLensMaps(
      indW,
      GLASS_H,
      GLASS_H / 2,
      indRefH,
      indMag,
      IND_DISPERSION,
      DISP_TAPS.map(t => t.f),
      IND_MAP_RASTER_SCALE
    )
    // feImage 是 data URL，必须等解码完成再挂 url()：未解码时 feDisplacementMap
    // 把透明像素当成零位移向量，字形会被甩出画布
    let loaded = 0
    const done = () => {
      if (++loaded < taps.length) return
      if (indMapsRef.current.key !== indMapsKey) return
      indMapsRef.current.building = false
      indMapsRef.current.ready = true
      setIndMaps({ key: indMapsKey, taps })
    }
    taps.forEach(u => {
      const im = new Image()
      im.onload = done
      im.onerror = done
      im.src = u
    })
  }, [svgLens, indW, GLASS_H, indRefH, indMag, indMapsKey])

  // 空闲预热：首屏渲染完再建图，不抢首屏主线程
  React.useEffect(() => {
    if (!svgLens) return
    let cancelled = false
    const warm = () => {
      if (!cancelled) ensureIndMaps()
    }
    const hasIdle = typeof requestIdleCallback === 'function'
    const handle = hasIdle ? requestIdleCallback(warm, { timeout: 2500 }) : setTimeout(warm, 1500)
    return () => {
      cancelled = true
      if (hasIdle) cancelIdleCallback(handle)
      else clearTimeout(handle)
    }
  }, [svgLens, ensureIndMaps])

  // 滤镜只在按压期间挂载：静止时原版 refractionHeight × progress = 0、无 blur、
  // 无高光 —— 常挂 backdrop-filter 只会让底栏每次滚动重绘都多跑一遍 20+ 图元的
  // 滤镜链。挂载前提是位移图已解码（ready）且 href 已随 state 提交进 DOM。
  const syncIndFilter = React.useCallback(on => {
    const st = indMapsRef.current
    const ready =
      st.ready && st.key === indMapsKeyRef.current && indMapsDomKeyRef.current === st.key
    const ind = indicatorRef.current
    if (ind) {
      const want = on && ready ? `url(#${indFilterIdRef.current})` : 'none'
      if (ind.style.backdropFilter !== want) ind.style.backdropFilter = want
    }
  }, [])

  // 换图后必须跨帧重绘：feImage 的 data URL 解码完成后 Chromium 不会重跑已挂载的
  // backdrop-filter，必须让 'none' 真实绘制一帧再写回 url()（同一任务内同步
  // none → 回流 → url 会被样式系统合并，'none' 从未被绘制 → 位移永远为零）
  const repaintInd = React.useCallback(() => {
    const ind = indicatorRef.current
    if (ind) ind.style.backdropFilter = 'none'
    requestAnimationFrame(() => {
      requestAnimationFrame(() => syncIndFilter(true))
    })
  }, [syncIndFilter])

  // 图已提交进 DOM：正在按压就补挂滤镜（跨帧重绘），否则做一次「挂-摘」预热 ——
  // 静止时 scale = 0，挂上滤镜的渲染结果与不挂完全一致（肉眼不可见），但 Chromium
  // 会因此提前解码位移图并编译滤镜程序，首次按压不掉帧
  React.useEffect(() => {
    indMapsDomKeyRef.current = indMaps ? indMaps.key : ''
    if (!svgLens || !indMaps || indMaps.key !== indMapsKey) {
      syncIndFilter(false)
      return
    }
    const st = pressRef.current
    if (st.target > 0 || st.progress > 0.001) {
      repaintInd()
      return
    }
    const ind = indicatorRef.current
    if (ind) ind.style.backdropFilter = `url(#${indFilterId})`
    const t = setTimeout(() => {
      const s = pressRef.current
      if (s.target <= 0 && s.progress <= 0.001) syncIndFilter(false)
    }, 250)
    return () => clearTimeout(t)
  }, [indMaps, indMapsKey, svgLens, indFilterId, repaintInd, syncIndFilter])

  // 容器位移图：data URL 异步解码，解码完必须跨帧重绘一次才会生效
  React.useEffect(() => {
    if (!svgLens || !lensMap) return
    let cancelled = false
    const rafs = []
    const repaint = () => {
      const el = glassRef.current
      if (!el || cancelled) return
      el.style.backdropFilter = 'none'
      rafs.push(
        requestAnimationFrame(() => {
          rafs.push(
            requestAnimationFrame(() => {
              if (!cancelled) el.style.backdropFilter = `url(#${lensFilterId})`
            })
          )
        })
      )
    }
    const img = new Image()
    img.onload = () => {
      if (cancelled) return
      setTimeout(repaint, 30)
      setTimeout(repaint, 150)
    }
    img.src = lensMap
    return () => {
      cancelled = true
      rafs.forEach(id => cancelAnimationFrame(id))
    }
  }, [svgLens, lensMap, lensFilterId])

  // 长按（原版 InteractiveHighlight spring(0.5f, 300f)），一切随 progress ramp：
  //   lens(10dp*p, 14dp*p) + 7 抽样色散   折射 0 → 满（静止完全无折射）
  //   highlight alpha p             0.5dp 内侧描边高光（45° 强度调制）
  //   shadow alpha p                外阴影 24dp 半径 / 4dp 偏移 / Black@0.1
  //   innerShadow 8dp*p             内阴影 alpha 0.15*p
  //   暗化 0.1*(1-p) 淡出 + Black@0.03*p 淡入（原版 onDrawSurface）
  //   指示器 ×1.393（56→78dp，超出底栏）；蓝色标签内容 ×1.2；固定标签层 ×containerScale
  const applyFrame = React.useCallback((p, x, sc, scY) => {
    const geo = geoRef.current || { indW: 0, GLASS_H: 56, GLASS_PAD: 4, CONTAINER_H: 64, canvasW: 380, indMag: 14 }
    const { indW, GLASS_H, GLASS_PAD, CONTAINER_H, canvasW, indMag } = geo
    const scale = sc == null ? 1 + (IND_PRESSED_SCALE - 1) * p : sc
    const scaleYBase = scY == null ? scale : scY
    // 拖拽形变：把平滑速度转成 X/Y 系数叠在按压缩放之上（原版 layerBlock 两行）
    const { velX, velY } = stretchFactors(pressRef.current.vel)
    const scaleX = scale / (1 - velX)
    const scaleY = scaleYBase * (1 - velY)
    // 容器级缩放（原版 containerScale）：固定文字层与蓝色内容层共用同一个值，
    // 否则按压时两侧标签外移而蓝色层不动 → 蓝色文字看着比邻居偏移
    const glassW = Math.max(1, canvasW - 2 * GLASS_PAD)
    const cs = 1 + (IND_CONTAINER_GROW_DP / glassW) * p
    const ind = indicatorRef.current
    // 指示器几何（蓝色内容层反平移要用到）
    let w = indW
    let h = GLASS_H
    let dl = 0
    let dt = 0
    if (ind) {
      // 必须改几何尺寸而非 transform: scale()——Chromium 对带 transform 缩放的
      // backdrop-filter 按缩放前尺寸裁剪采样区，溢出边缘就没有折射
      w = indW * scaleX
      h = GLASS_H * scaleY
      dl = (w - indW) / 2
      dt = (h - GLASS_H) / 2
      const left = GLASS_PAD - dl
      const top = GLASS_PAD - dt
      const c = frameCacheRef.current
      // 以下全部「值变了才写」：拖动期这些几何量逐帧相同，无条件重写会触发样式失效
      if (c.w !== w) {
        ind.style.width = `${w}px`
        c.w = w
      }
      if (c.h !== h) {
        ind.style.height = `${h}px`
        ind.style.borderRadius = `${h / 2}px`
        c.h = h
      }
      if (c.left !== left) {
        ind.style.left = `${left}px`
        c.left = left
      }
      if (c.top !== top) {
        ind.style.top = `${top}px`
        c.top = top
      }
      if (c.tx !== x) {
        ind.style.transform = `translateX(${x}px)`
        c.tx = x
      }
      // 原版外阴影 Shadow.Default(radius 24dp, offsetY 4dp, Black@0.1)，只有 alpha 随按压
      // 内阴影 InnerShadow(radius 8dp, offsetY 8dp, Black@0.15)，radius/offset/alpha 全随按压
      const shadow =
        p > 0.004
          ? `0 4px 24px rgba(0,0,0,${(0.1 * p).toFixed(3)}), inset 0 ${(8 * p).toFixed(1)}px ${(8 * p).toFixed(1)}px rgba(0,0,0,${(0.15 * p).toFixed(3)})`
          : 'none'
      if (c.shadow !== shadow) {
        ind.style.boxShadow = shadow
        c.shadow = shadow
      }
      // 位移图铺满放大区域；7 张色散图的归一化都是 indMag*(1+|dispersion|)，
      // 所以 7 个 feDisplacementMap 共用同一个 scale = 2*norm*p
      // （每张图里已烘焙好自己的 base*(1 + I*f)，见 generateDispersedLensMaps）
      if (c.mapW !== w || c.mapH !== h) {
        c.mapW = w
        c.mapH = h
        indMapImgRefs.current.forEach(img => {
          if (img) {
            img.setAttribute('width', w)
            img.setAttribute('height', h)
          }
        })
      }
      const dispScale = (2 * indMag * (1 + IND_DISPERSION) * p).toFixed(2)
      if (c.dispScale !== dispScale) {
        c.dispScale = dispScale
        indDispRefs.current.forEach(el => {
          if (el) el.setAttribute('scale', dispScale)
        })
      }
      // 蓝色层：clip-path 裁成指示器当前的胶囊矩形（含按压放大与位移）。
      // 注意必须加上 translateX(x) —— 指示器的实际左边缘是 left + x，
      // left 只是静态基准（漏掉 x 会让蓝色停在起始槽位不动）
      const blueLayer = blueLayerRef.current
      if (blueLayer) {
        const clipLeft = left + x
        const clip = `inset(${top.toFixed(1)}px ${(canvasW - clipLeft - w).toFixed(1)}px ${(CONTAINER_H - top - h).toFixed(1)}px ${clipLeft.toFixed(1)}px round ${(h / 2).toFixed(1)}px)`
        if (c.clip !== clip) {
          blueLayer.style.clipPath = clip
          c.clip = clip
        }
      }
    }
    // 固定标签层：原版 containerScale = 1 + 16dp/containerW * pressProgress，
    // 围绕容器中心整体轻微放大
    const textLayer = textLayerRef.current
    if (textLayer) textLayer.style.transform = `scale(${cs.toFixed(4)})`
    // 蓝色层内容同步 containerScale，保证与固定文字层的字形对齐
    const blueScale = blueScaleRef.current
    if (blueScale) blueScale.style.transform = `scale(${cs.toFixed(4)})`
    // 原版 onDrawSurface 两层覆盖：暗化淡出 + 按压黑 3% 淡入
    const dim = indDimRef.current
    if (dim) dim.style.opacity = (0.1 * (1 - p)).toFixed(3)
    const dark = indDarkRef.current
    if (dark) dark.style.opacity = (0.03 * p).toFixed(3)
    // 原版 Highlight.Default.copy(alpha=progress)：0.5dp 内侧描边环，
    // 白色 × |dot(SDF 梯度, 45°)| —— 直边上恒为 |cos45°|=0.707，圆角弧中段最亮
    const hi = indHiRef.current
    if (hi) hi.style.opacity = (0.5 * p).toFixed(3)
  }, [])

  // 五条弹簧逐帧驱动：progress / sc(X) / scY / vel / px，无 CSS transition
  const startPressLoop = React.useCallback(() => {
    const st = pressRef.current
    if (st.raf) return
    const idle =
      st.progress === st.target && st.velocity === 0 &&
      st.sc === st.scTarget && st.sv === 0 &&
      st.scY === st.scYTarget && st.svY === 0 &&
      st.vel === st.velTarget && st.velV === 0 &&
      st.px === st.pxTarget && st.pv === 0
    if (idle) return
    st.last = performance.now()
    const tick = () => {
      const now = performance.now()
      const dt = Math.min((now - st.last) / 1000, 0.05)
      st.last = now
      const settledPress =
        Math.abs(st.target - st.progress) <= SPRING_THRESHOLD &&
        Math.abs(st.velocity) <= SPRING_THRESHOLD
      const settledScale =
        Math.abs(st.scTarget - st.sc) <= SPRING_THRESHOLD &&
        Math.abs(st.sv) <= SPRING_THRESHOLD
      const settledScaleY =
        Math.abs(st.scYTarget - st.scY) <= SPRING_THRESHOLD &&
        Math.abs(st.svY) <= SPRING_THRESHOLD
      const settledVel =
        Math.abs(st.velTarget - st.vel) <= SPRING_THRESHOLD &&
        Math.abs(st.velV) <= SPRING_THRESHOLD
      const settledPos =
        Math.abs(st.pxTarget - st.px) <= 0.5 && Math.abs(st.pv) <= 0.5
      if (settledPress && settledScale && settledScaleY && settledVel && settledPos) {
        st.progress = st.target
        st.velocity = 0
        st.sc = st.scTarget
        st.sv = 0
        st.scY = st.scYTarget
        st.svY = 0
        st.vel = st.velTarget
        st.velV = 0
        st.px = st.pxTarget
        st.pv = 0
        indXRef.current = st.px
        applyFrame(st.progress, st.px, st.sc, st.scY)
        // 回落到静止：摘掉指示器滤镜，滚动时不再为它重跑整条色散链
        if (st.target <= 0) syncIndFilter(false)
        st.raf = 0
        return
      }
      if (!settledPress) {
        const r = springStep1D(st.progress, st.velocity, st.target, dt)
        st.progress = r.current
        st.velocity = r.velocity
      }
      if (!settledScale) {
        const r = springStepScale(st.sc, st.sv, st.scTarget, dt)
        st.sc = r.current
        st.sv = r.velocity
      }
      if (!settledScaleY) {
        const r = springStepScaleY(st.scY, st.svY, st.scYTarget, dt)
        st.scY = r.current
        st.svY = r.velocity
      }
      if (!settledVel) {
        const r = springStepVel(st.vel, st.velV, st.velTarget, dt)
        st.vel = r.current
        st.velV = r.velocity
      }
      if (!settledPos) {
        const r = springStep1D(st.px, st.pv, st.pxTarget, dt)
        st.px = r.current
        st.pv = r.velocity
        indXRef.current = st.px
      }
      applyFrame(st.progress, st.px, st.sc, st.scY)
      st.raf = requestAnimationFrame(tick)
    }
    st.raf = requestAnimationFrame(tick)
  }, [applyFrame, syncIndFilter])

  // 拖动跟手：直接设置位置并清速度；velFrac（tab/秒）喂给形变弹簧
  const followIndicator = React.useCallback((x, velFrac) => {
    const st = pressRef.current
    st.px = x
    st.pv = 0
    st.pxTarget = x
    indXRef.current = x
    if (velFrac != null) {
      st.velTarget = velFrac
      // 位置是直写的，但形变靠弹簧推进 —— 必须保证 loop 在跑，
      // 否则长按放大 settle 后 loop 会停，拉伸就不跟手了
      startPressLoop()
    }
    applyFrame(st.progress, x, st.sc, st.scY)
  }, [applyFrame, startPressLoop])

  // 弹簧动画到目标位置（拖动 snap / 路由切换）
  // v0 = 初速度（px/s）：松手时注入指针速度，指示器带惯性飞向目标槽位并过冲回弹
  const animateIndicatorTo = React.useCallback((x, v0 = 0) => {
    const st = pressRef.current
    st.pxTarget = x
    if (v0) st.pv = v0
    startPressLoop()
  }, [startPressLoop])

  // 路由驱动指示器位置（拖动/点击之外的来源）。染色槽位由 applyFrame 按指示器
  // 实际位置推导 —— 指示器滑到哪一格，那一格的字才变蓝
  React.useEffect(() => {
    if (!svgLens || indW <= 4) return
    animateIndicatorTo(activeTab * indW)
  }, [svgLens, activeTab, indW, animateIndicatorTo])

  // 静止态也要写一遍几何：首屏弹簧本就到位，startPressLoop 判定 idle 直接返回，
  // applyFrame 一次都没跑 → 指示器停在 JSX 初值（left = GLASS_PAD，无 translateX），
  // 深链（如 /en 直接刷新）会先闪在第一个槽位。这里在首帧绘制前补一次同步
  useLayoutSync(() => {
    if (!svgLens || indW <= 4) return
    const st = pressRef.current
    if (st.raf) return
    st.px = st.pxTarget = activeTab * indW
    st.pv = 0
    st.progress = st.target = 0
    st.velocity = 0
    st.sc = st.scTarget = 1
    st.sv = 0
    st.scY = st.scYTarget = 1
    st.svY = 0
    st.vel = st.velTarget = 0
    st.velV = 0
    indXRef.current = st.px
    applyFrame(0, st.px, 1, 1)
  }, [svgLens, indW, activeTab, applyFrame])

  // 底栏指针交互：拖动切换 tab（横向），按住不动触发长按放大
  const handleBarPointerDown = React.useCallback((e) => {
    const st = pressRef.current
    if (st.pointerId !== null) return
    const n = Math.max(1, tabsRef.current.length)
    const tabW = indW
    if (tabW <= 4) return
    st.pointerId = e.pointerId
    st.startX = e.clientX
    st.startY = e.clientY
    st.indX0 = indXRef.current
    st.dragging = false
    st.target = 1
    // 几何缩放走独立弹簧（欠阻尼 ζ=0.6，会轻微过冲），目标必须显式设置：
    // scTarget 恒为 1 时缩放弹簧永远静止，指示器只折射不放大（超出底栏那一下没了）
    st.scTarget = IND_PRESSED_SCALE
    st.scYTarget = IND_PRESSED_SCALE
    // 形变弹簧归零：上一次拖拽残留的拉伸/速度不带到本次按压
    st.vel = st.velTarget = 0
    st.velV = 0
    st.dragVel = 0
    // 首次按下时若位移图还没建好（空闲预热尚未跑），立刻补建；
    // 挂滤镜的时机由 syncIndFilter 把关（图没解码好就保持 'none'）
    ensureIndMaps()
    syncIndFilter(true)
    // 原版 beginTabDrag：按下哪个 tab，指示器就弹簧滑向哪个 tab 并开始放大；
    // 拖动基线也是被按 tab（原版 dragTab: newTarget = startTabIndex + delta/tabW）
    const rect = containerRef.current && containerRef.current.getBoundingClientRect()
    if (rect) {
      const idx = Math.max(0, Math.min(n - 1, Math.floor((e.clientX - rect.left - GLASS_PAD) / tabW)))
      st.pxTarget = idx * tabW
      st.indX0 = idx * tabW
    }
    startPressLoop()

    // 指针速度估计（px/s，一阶低通）：松手时注入位置弹簧做「甩出 → 过冲回弹」
    let lastX = 0
    let lastT = 0
    let pendingX = null
    const flushDrag = () => {
      st.dragRaf = 0
      if (pendingX == null) return
      const x = pendingX
      pendingX = null
      // 速度换算成 tab/秒（原版 velocity 单位就是 valueRange/秒）→ 驱动形变弹簧
      followIndicator(x, st.dragVel / tabW)
    }

    const move = (ev) => {
      if (ev.pointerId !== st.pointerId) return
      const dx = ev.clientX - st.startX
      const dy = ev.clientY - st.startY
      if (!st.dragging) {
        // 横向主导且超过 14px 才算拖动：按住时的微漂移不取消长按（原版行为）
        if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(dy) * 1.5) return
        st.dragging = true
        // 拖动时保持放大跟手（原版：指示器随手指移动且持续放大，不缩回）
        st.target = 1
        startPressLoop()
        lastX = ev.clientX
        lastT = performance.now()
        st.dragVel = 0
      }
      const now = performance.now()
      const dtms = now - lastT
      if (dtms > 0) {
        const v = ((ev.clientX - lastX) / dtms) * 1000
        st.dragVel = st.dragVel * 0.6 + v * 0.4
        lastX = ev.clientX
        lastT = now
      }
      const maxX = (n - 1) * tabW
      pendingX = Math.max(0, Math.min(maxX, st.indX0 + dx))
      // rAF 合并：pointermove 在 120/240Hz 上一帧可触发多次，合并到每帧至多一次
      if (!st.dragRaf) st.dragRaf = requestAnimationFrame(flushDrag)
    }

    const release = (ev) => {
      if (ev.pointerId !== st.pointerId) return
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
      if (st.dragRaf) {
        cancelAnimationFrame(st.dragRaf)
        st.dragRaf = 0
      }
      pendingX = null
      st.pointerId = null
      st.release = null
      st.move = null
      if (st.dragging) {
        // 拖动结束：snap 到最近的 tab 并导航；抑制随后的原生 click
        // 用时间戳而非布尔：拖动后 click 可能落在祖先元素上不触发 handler，布尔会遗留误吞下次点击
        suppressClickUntilRef.current = performance.now() + 300
        const idx = Math.max(0, Math.min(n - 1, Math.round(indXRef.current / tabW)))
        // Q弹：把拖拽速度注入位置弹簧。ζ=0.5 对初速度的响应幅度 ≈ v0/ωd，
        // 限幅 tabW*6 → 约 38px 过冲（明显能看出回弹，又不甩过一个 tab 宽）
        const vClamp = tabW * 6
        const v0 = Math.max(-vClamp, Math.min(vClamp, st.dragVel || 0))
        animateIndicatorTo(idx * tabW, v0)
        const tab = tabsRef.current[idx]
        if (tab) {
          if (tab.subMenus && tab.subMenus.length > 0) {
            setSubMenuOpen(idx)
          } else {
            setSubMenuOpen(null)
            routerRef.current.push(tab.href)
          }
        }
      }
      st.dragVel = 0
      // 形变回弹：速度目标归零 → vel 弹簧衰减 → 拉伸松开；scY 同步回到 1
      st.velTarget = 0
      st.target = 0
      st.scTarget = 1
      st.scYTarget = 1
      startPressLoop()
    }

    st.move = move
    st.release = release
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
  }, [indW, GLASS_PAD, followIndicator, animateIndicatorTo, startPressLoop, ensureIndMaps, syncIndFilter])

  React.useEffect(() => {
    const st = pressRef.current
    return () => {
      if (st.raf) {
        cancelAnimationFrame(st.raf)
        st.raf = 0
      }
      if (st.dragRaf) {
        cancelAnimationFrame(st.dragRaf)
        st.dragRaf = 0
      }
      if (st.release) {
        window.removeEventListener('pointermove', st.move)
        window.removeEventListener('pointerup', st.release)
        window.removeEventListener('pointercancel', st.release)
        st.release = null
        st.move = null
      }
    }
  }, [])

  const handleTabSelect = React.useCallback((i) => {
    if (performance.now() < suppressClickUntilRef.current) return
    const tab = tabsRef.current[i]
    if (!tab) return
    if (tab.subMenus.length > 0) {
      setSubMenuOpen(prev => prev === i ? null : i)
    } else {
      setSubMenuOpen(null)
      routerRef.current.push(tab.href)
    }
  }, [])

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (!subMenuRef.current || subMenuRef.current.contains(e.target)) return
      // 点在底栏上时交给 handleTabSelect 决定（切换面板 / 收起 / 导航）：
      // 同一次点击里 button 的 onClick 先执行、document 的监听后执行，
      // 若这里也清空，就会把刚设好的新面板覆盖掉 —— 切换父级 tab 要点两次
      if (containerRef.current && containerRef.current.contains(e.target)) return
      setSubMenuOpen(null)
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const widthStyle = `min(calc(100% - ${isDesktop ? '4rem' : '2rem'}), ${tabs.length * TAB_WIDTH}px)`

  // 子菜单面板：锚在选中 tab 正上方。
  // 定位必须走内联样式：面板带 glass-card，而 `#theme-glass .glass-card` 里的
  // position: relative（id + class 选择器）会压过 Tailwind 的 .fixed（单类选择器），
  // 面板因此掉回文档流、被挤到页面最底部。内联样式优先级最高，不受那条规则影响。
  const renderSubMenu = () => {
    if (subMenuOpen === null || !tabs[subMenuOpen]?.subMenus.length) return null
    // 底栏整体在视口水平居中，所以 tab 中心相对视口中心的偏移 =
    // 槽位中心（GLASS_PAD + (i + 0.5) * indW）减去容器半宽
    const offset = GLASS_PAD + (subMenuOpen + 0.5) * indW - canvasW / 2
    return (
      <div
        ref={subMenuRef}
        className='glass-card p-2'
        style={{
          position: 'fixed',
          // 底栏 bottom 16px、高 CONTAINER_H，再留 8px 间隙
          bottom: `${CONTAINER_H + 16 + 8}px`,
          left: '50%',
          transform: `translateX(calc(-50% + ${offset.toFixed(2)}px))`,
          zIndex: 40,
          minWidth: 160,
          maxWidth: 'calc(100vw - 16px)'
        }}>
        {tabs[subMenuOpen].subMenus.map((s, i) => (
          <SmartLink
            key={i}
            href={s.href}
            className='block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-white/10 dark:hover:bg-white/5 rounded-lg whitespace-nowrap'
            onClick={() => setSubMenuOpen(null)}>
            {s.icon && <i className={s.icon + ' mr-2'} />}
            {s.name}
          </SmartLink>
        ))}
      </div>
    )
  }

  // SVG 透镜底栏：backdrop-filter 直接采样真实页面，feDisplacementMap 做透镜折射。
  // 选中项图标+文字染 accent 赤陶（fgTexture tint 掩膜），
  // 指示器胶囊全透明，静止仅 10% 暗化，按压时折射/高光/阴影 ramp + ×1.393 放大
  if (svgLens) {
    // 颜色全部走 CSS 变量，不再由 JS 的 isDarkMode 决定 ——
    // 之前底栏自己判断明暗，和 <html>.dark 不同步时会出现"暗色页面里一条亮底栏"。
    const accent = 'rgb(var(--glass-accent-rgb))'
    // 未选中项降到次级墨色：图标是实心字形，纯黑在玻璃上像 8 个印章。
    // 选中项仍由 accent 层裁切给出 —— 一屏只亮一个。
    const contentColor = 'var(--ink-2)'
    const dimColor = 'var(--ink-1)'
    const textHalo = 'none'
    // 标签字形（图标 + 文字）：颜色由 currentColor 决定，选中项传 accent
    const glyphContent = (tab) => (
      <>
        <svg
          style={{ width: ICON_SIZE, height: ICON_SIZE, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.25))' }}
          viewBox='0 0 24 24'
          fill='currentColor'>
          <path d={tab.icon} />
        </svg>
        <span style={{ fontSize: FONT_SIZE, fontWeight: 500, whiteSpace: 'nowrap' }}>{tab.label}</span>
      </>
    )
    const glyphBox = {
      position: 'absolute',
      width: indW,
      height: GLASS_H,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2
    }
    // 0.5dp 内侧描边环（原版 HighlightModifier.kt：stroke 0.5dp + blur 0.25dp + 裁掉外侧一半）。
    // 用四条 inset 阴影拼出 1px 环：贴边描边跟着 border-radius 走（圆角处自然收弯）。
    // 强度 = |dot(SDF 梯度, 45°)|：直边上梯度恒为轴向 → |cos45°| = 0.707 处处相同，
    // 只有圆角弧中段法线转到 45° 时到 1。四条同亮度的环在圆角处叠加 → 自然形成角点高光。
    // 不用 mask/mask-composite 做渐变环：unprefixed mask 在部分 Chromium 上会静默失效
    // （React 的 style[styleName] = value 对不认识的属性直接变成 expando，不报错）
    const ringStyle = {
      position: 'absolute',
      inset: 0,
      borderRadius: 'inherit',
      pointerEvents: 'none',
      boxShadow: isDarkMode
        ? 'inset 0 1px 0 rgba(255,255,255,0.62), inset 0 -1px 0 rgba(255,255,255,0.62), inset 1px 0 0 rgba(255,255,255,0.62), inset -1px 0 0 rgba(255,255,255,0.62)'
        : 'inset 0 1px 0 rgba(255,255,255,0.80), inset 0 -1px 0 rgba(255,255,255,0.80), inset 1px 0 0 rgba(255,255,255,0.80), inset -1px 0 0 rgba(255,255,255,0.80)',
      opacity: 0
    }
    return (
      <>
        {renderSubMenu()}
        {canvasW > 10 && tabs.length > 0 && (
          <div
            ref={containerRef}
            onPointerDown={handleBarPointerDown}
            onPointerEnter={ensureIndMaps}
            onContextMenu={(e) => e.preventDefault()}
            style={{
              position: 'fixed',
              bottom: '16px',
              left: '50%',
              transform: 'translateX(-50%)',
              height: `${CONTAINER_H}px`,
              width: widthStyle,
              zIndex: 30,
              userSelect: 'none',
              WebkitUserSelect: 'none',
              WebkitTouchCallout: 'none',
              // 手势全归底栏（原版 Android bar 独占触摸）：按住不被页面滚动抢走触发 pointercancel
              touchAction: 'none',
            }}>
            <svg
              aria-hidden='true'
              width='0'
              height='0'
              style={{ position: 'absolute', pointerEvents: 'none' }}>
              {/* 容器玻璃：原版 lens(24dp,-24dp) + blur(8dp) + saturate(1.5)，恒定不随按压变 */}
              <filter id={lensFilterId} colorInterpolationFilters='sRGB'>
                <feImage
                  href={lensMap}
                  x={0}
                  y={0}
                  width={canvasW}
                  height={CONTAINER_H}
                  result='map'
                  preserveAspectRatio='none'
                />
                <feDisplacementMap
                  in='SourceGraphic'
                  in2='map'
                  scale={LENS_MAX_MAG * 2}
                  xChannelSelector='R'
                  yChannelSelector='G'
                />
                <feGaussianBlur stdDeviation={1.4} />
                <feColorMatrix type='saturate' values='1.35' />
              </filter>
              {/* 指示器透镜 + 色散：原版 lens(10dp*p, 14dp*p) + chromaticAberration。
                  7 张位移图，第 k 张烘焙的位移向量 = base × (1 + I × f_k)
                  （I = (cx*cy)/(hx*hy) 即原版 dispersionIntensity）：
                  原版采样位置 = refractedScreen + dispersedOffset × f，而
                  refractedScreen 已含基础折射位移，所以 base 必须留在每张图里 ——
                  只烘焙 base×I 的话，两条中轴线 I=0 会完全没有位移。
                  7 个 feDisplacementMap 共用同一 scale，各按原版权重取通道后相加：
                    R = (t0+t1+t2)/3.5 + t6/7；G = t1/7 + (t2+t3+t4)/3.5；B = (t4+t5+t6)/3
                  每个通道由 3 个不同偏移抽样平均而成 → 两端那种发虚的彩虹边。
                  静止 scale = 0（且整条滤镜被摘掉），随按压 0→满 逐帧 ramp。
                  位移图懒加载：图没解码好时不渲染，避免空 href 的 feImage */}
              {indMaps && (
                <React.Fragment>
                  <filter id={indFilterId} colorInterpolationFilters='sRGB'>
                    {DISP_TAPS.map((tap, k) => (
                      <React.Fragment key={k}>
                        <feImage
                          ref={el => (indMapImgRefs.current[k] = el)}
                          href={indMaps.taps[k]}
                          x={0}
                          y={0}
                          width={indW}
                          height={GLASS_H}
                          result={`dmap${k}`}
                          preserveAspectRatio='none'
                        />
                        <feDisplacementMap
                          ref={el => (indDispRefs.current[k] = el)}
                          in='SourceGraphic'
                          in2={`dmap${k}`}
                          scale={0}
                          xChannelSelector='R'
                          yChannelSelector='G'
                          result={`tap${k}`}
                        />
                        <feColorMatrix
                          in={`tap${k}`}
                          type='matrix'
                          values={`${tap.w[0]} 0 0 0 0  0 ${tap.w[1]} 0 0 0  0 0 ${tap.w[2]} 0 0  0 0 0 1 0`}
                          result={`wt${k}`}
                        />
                      </React.Fragment>
                    ))}
                    {/* 7 层相加（k2=k3=1 纯加法）。alpha 行必须是 1 而不是各 1/7：
                        Chromium 的 feColorMatrix 输出按新 alpha 预乘，alpha 取 1/7 时
                        每层贡献只剩 (1/7)·w·C，7 层加完是 C/7（实测指示器整块发黑，
                        rgb(19) vs 背景 rgb(139)）；取 1 时每层贡献 w·C，加完正好 C，
                        alpha 累加到 7 被 clamp 回 1。每通道权重和为 1，不会溢出 */}
                    {DISP_TAPS.slice(1).map((_, i) => (
                      <feComposite
                        key={i}
                        in={i === 0 ? 'wt0' : `sum${i}`}
                        in2={`wt${i + 1}`}
                        operator='arithmetic'
                        k1={0}
                        k2={1}
                        k3={1}
                        k4={0}
                        result={`sum${i + 1}`}
                      />
                    ))}
                  </filter>
                </React.Fragment>
              )}
            </svg>
            {/* 玻璃底板：只能用 backdropFilter: url(#lens) 折射。
                绝不能同时写 -webkit-backdrop-filter: blur(...) —— Chromium 中这两者
                是同一属性的别名，-webkit 在后会覆盖 url()，导致位移全部失效，永远只剩纯模糊 */}
            <div
              ref={glassRef}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: `${CONTAINER_H / 2}px`,
                backdropFilter: `url(#${lensFilterId})`,
                // 底栏是 chrome，玻璃可以更薄：0.55 的透光 + 透镜折射。
                // 因为下面压的是文章卡（也是玻璃），必须留一条亮边把两层分开，
                // 否则两块玻璃会糊成一片。
                // 底栏玻璃比内容面稍厚一点（0.68），否则压在文章卡上会糊成一片。
                background: 'var(--dock-bg)',
                border: '1px solid var(--glass-border)',
                boxShadow: 'var(--glass-shadow)'
              }}
            />
            {/* 固定文字层（原版 Layer 2 tab content，z=1）：所有 tab 的 icon+label
                固定在各自槽位，永不移动（按压时整层按 containerScale 轻微放大）。
                这一层全部用 contentColor —— 蓝色由下面那层裁切出来 */}
            <div
              ref={textLayerRef}
              style={{ position: 'absolute', inset: 0, zIndex: 1, pointerEvents: 'none', transformOrigin: 'center', willChange: 'transform' }}>
              {tabs.map((tab, i) => (
                <div
                  key={i}
                  style={{
                    ...glyphBox,
                    top: GLASS_PAD,
                    left: GLASS_PAD + i * indW,
                    color: contentColor,
                    textShadow: textHalo,
                  }}>
                  {glyphContent(tab)}
                </div>
              ))}
            </div>
            {/* 蓝色文字层（原版 accentColor tint 掩膜）：整层都画成 accent，由 applyFrame
                每帧把 clip-path 设成指示器当前的胶囊矩形。于是蓝色严格等于胶囊轮廓 ——
                拖到两格之间时两个字各被切一半，和原版一致（不是整格换色）。
                放在指示器之前、同 zIndex，靠 DOM 顺序画在它下面 → 按压时 backdrop 能采样到 */}
            <div
              ref={blueLayerRef}
              style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}>
              <div
                ref={blueScaleRef}
                style={{ position: 'absolute', inset: 0, transformOrigin: 'center', willChange: 'transform' }}>
                {tabs.map((tab, i) => (
                  <div
                    key={i}
                    style={{
                      ...glyphBox,
                      top: GLASS_PAD,
                      left: GLASS_PAD + i * indW,
                      color: accent,
                      // 不重复 textShadow：这一层与固定文字层位置完全重合，
                      // 再画一次 halo 会让胶囊内的字外发光叠成两倍（选中项发白光的根因）
                    }}>
                    {glyphContent(tab)}
                  </div>
                ))}
              </div>
            </div>
            {/* 透明透镜指示器（原版 Layer 3，z=2）：独立滑动/放大（文字层不动）。
                backdrop = 玻璃底板 + 固定文字层，折射位移作用于被覆盖的内容 ——
                长按放大时背景随镜头弯折；静止时透镜无位移（scale=0），内容原样透出 */}
            <div
              ref={indicatorRef}
              style={{
                position: 'absolute',
                top: GLASS_PAD,
                left: GLASS_PAD,
                width: indW,
                height: GLASS_H,
                borderRadius: `${GLASS_H / 2}px`,
                background: 'transparent',
                // 初始 'none'：位移图懒加载，解码完成后由 syncIndFilter 在按压时挂上。
                // 静止时原版折射为 0，摘掉滤镜可省掉整条色散链的逐帧开销
                backdropFilter: 'none',
                zIndex: 2,
                pointerEvents: 'none',
                transformOrigin: 'center',
                willChange: 'transform',
              }}>
              {/* 原版 onDrawSurface：暗化 dimColor@0.1（静止）→ 0（按压） */}
              <div
                ref={indDimRef}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 'inherit',
                  background: dimColor,
                  opacity: 0.1,
                }}
              />
              {/* 原版 onDrawSurface 第二层：Black@0.03*progress（按压淡入） */}
              <div
                ref={indDarkRef}
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 'inherit',
                  background: '#000000',
                  opacity: 0,
                }}
              />
              {/* 原版 Highlight.Default.copy(alpha=progress)：0.5dp 内侧描边环 */}
              <div ref={indHiRef} style={ringStyle} />
            </div>
            {/* 点击层（z=3）：纯透明按钮，仅承载点击区域与手势 —— 文字渲染全部
                在固定文字层（z=1），点击元素不含任何可见内容 */}
            <div className='absolute inset-0 flex h-full' style={{ zIndex: 3 }}>
              {tabs.map((tab, i) => (
                <button
                  key={i}
                  type='button'
                  onClick={() => handleTabSelect(i)}
                  aria-label={tab.label}
                  className='flex-1 relative cursor-pointer'
                  style={{ background: 'transparent', border: 'none', padding: 0, WebkitTapHighlightColor: 'transparent' }}
                />
              ))}
            </div>
          </div>
        )}
      </>
    )
  }

  // 回退底栏：SSR / 不支持 backdrop-filter url() 的浏览器（Safari、Firefox、触屏）
  return (
    <>
      {renderSubMenu()}
      <nav ref={containerRef} className='fixed bottom-4 left-0 right-0 z-30 glass-nav'>
        <div className='flex justify-around items-center mx-auto py-2' style={{ width: widthStyle }}>
          {tabs.map((tab, idx) => (
            <button
              key={idx}
              onClick={() => handleTabSelect(idx)}
              className='flex flex-col items-center gap-1 px-3 py-1 text-xs transition-colors'
              style={{ color: activeTab === idx ? (isDarkMode ? ACCENT_DARK : ACCENT_LIGHT) : undefined }}
            >
              <svg className={`w-5 h-5 ${activeTab === idx ? '' : 'text-gray-500 dark:text-gray-400'}`} viewBox='0 0 24 24' fill='currentColor'>
                <path d={tab.icon} />
              </svg>
              {tab.label}
            </button>
          ))}
        </div>
      </nav>
    </>
  )
}

export default BottomTabs
