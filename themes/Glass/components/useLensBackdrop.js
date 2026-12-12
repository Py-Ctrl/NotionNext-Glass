// @ts-nocheck
'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'
import { generateRoundedRectLensMap } from './capsuleLensMap'
import { acquireLensFilter, releaseLensFilter } from './lensFilterDefs'

/**
 * 给任意玻璃卡片挂 SVG 透镜折射（backdrop-filter: url(#feDisplacementMap)），
 * 默认参数 = 原版 liquid-glass-webgl Scroll Container 卡片
 * （build-scroll-container.ts：refractionHeight 16dp / refractionAmount -32dp /
 *   无模糊 / 饱和 1.5），静止即满强度边缘折射。
 *
 * 性能相关的两件事（都不改位移量、不改滤镜区域，视觉输出与逐元素渲染一致）：
 *  1. 滤镜去重：尺寸/圆角/参数相同的玻璃共用同一条 <filter>（lensFilterDefs），
 *     位移图纹理只解码一次；引用计数归零才移除。
 *  2. 少做无用功：几何没变就不重读圆角。
 *
 * 刻意不做（都会让卡片内容闪）：
 *  - 不再"关-开 backdrop-filter"强制重绘：每次切换都会让整卡内容重绘一帧；
 *  - 不再按可见性摘挂滤镜：滚动进出会让代码块、图表之类的子树闪；
 *  - 不再加 will-change / translateZ：合成层提升在滚动时会让子元素出现亚像素抖动。
 *
 * - 圆角自动读取元素 computed border-radius（响应式断点切换半径也能跟随）
 * - ResizeObserver 跟随尺寸变化重建位移图（120ms 防抖）
 * - feImage 的 data URL 异步加载后 Chromium 不重跑 backdrop-filter，
 *   新建滤镜后强制重绘一次（关-开，必须跨帧）
 * - 仅 Chromium 支持 url() 引用；Safari/Firefox / 触屏设备返回 null，
 *   调用方保留原有 CSS 模糊回退
 */
export function useLensBackdrop({
  refractionHeight = 16,
  maxMag = 32,
  blur = 0,
  saturate = 1.5,
  // 内部位移下限，不传则读 LIQUID_LENS_FLOOR。0 = 原版（只有边缘折射）
  floor,
} = {}) {
  // 回调 ref + state：卡片折叠/展开时目标元素会整体换掉，
  // useRef 只在首次挂载时被 effect 读到，换元素后透镜会静默失效
  const [el, setEl] = useState(null)
  const elRef = useCallback(node => setEl(node), [])
  const [supported] = useState(() => {
    if (typeof window === 'undefined' || typeof CSS === 'undefined' || !CSS.supports) return false
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    // 触屏默认也启用（LIQUID_LENS_TOUCH）；不用 pointer:coarse 判定，会误伤触屏笔记本
    if (
      window.matchMedia &&
      window.matchMedia('(hover: none)').matches &&
      !siteConfig('LIQUID_LENS_TOUCH', true, CONFIG)
    ) {
      return false
    }
    try {
      // 用朴素的 #probe：带长 id 的 value 在部分 Chromium 的 CSS.supports 会误判为 false
      return CSS.supports('backdrop-filter', 'url(#probe)')
    } catch (e) {
      return false
    }
  })
  const [size, setSize] = useState(null)
  const [radius, setRadius] = useState(16)
  const [filterId, setFilterId] = useState('')


  useEffect(() => {
    if (!supported || !el) return
    let timer = 0
    let lastRadius = -1
    const measure = () => {
      const w = Math.round(el.offsetWidth)
      const h = Math.round(el.offsetHeight)
      if (w < 8 || h < 8) return
      setSize(prev => {
        if (prev && prev.w === w && prev.h === h) return prev
        // getComputedStyle 会强制一次样式解析：尺寸没变就不读，
        // 拖窗口时每帧都读是白花的主线程时间
        const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0
        if (Math.abs(r - lastRadius) >= 0.5) {
          lastRadius = r
          setRadius(r)
        }
        return { w, h }
      })
    }
    // 尺寸防抖 120ms：拖窗口时 ResizeObserver 每帧触发，无防抖会反复重光栅位移图
    const update = () => {
      if (timer) clearTimeout(timer)
      timer = window.setTimeout(measure, 120)
    }
    measure() // 首测立即执行，避免首屏空窗
    const ro = new ResizeObserver(update)
    ro.observe(el)
    return () => {
      if (timer) clearTimeout(timer)
      ro.disconnect()
    }
  }, [supported, el])

  // 位移图光栅倍率，0.5 → 像素数 1/4（降采样视觉无损，见 capsuleLensMap.ts 文件头）
  const rasterScale = Number(siteConfig('LIQUID_LENS_RASTER_SCALE', 0.5, CONFIG)) || 0.5
  // floor：调用方显式传入优先，否则读主题配置（默认 0 = 原版行为）
  const floorEff =
    floor == null ? Number(siteConfig('LIQUID_LENS_FLOOR', 0, CONFIG)) || 0 : floor
  const mapUrl = useMemo(() => {
    if (!supported || !size) return ''
    return generateRoundedRectLensMap(
      size.w,
      size.h,
      radius,
      refractionHeight,
      maxMag,
      floorEff,
      rasterScale
    )
  }, [supported, size, radius, refractionHeight, maxMag, floorEff, rasterScale])

  // 共享滤镜：key 由几何 + 参数决定，同款玻璃拿到同一个 id
  const filterKey = useMemo(() => {
    if (!mapUrl || !size) return ''
    return [
      size.w,
      size.h,
      Math.round(radius * 10) / 10,
      refractionHeight,
      maxMag,
      floorEff,
      rasterScale,
      blur,
      saturate
    ].join('|')
  }, [mapUrl, size, radius, refractionHeight, maxMag, floorEff, rasterScale, blur, saturate])

  useEffect(() => {
    if (!filterKey || !mapUrl || !size) {
      setFilterId('')
      return
    }
    const id = acquireLensFilter(filterKey, {
      url: mapUrl,
      w: size.w,
      h: size.h,
      maxMag,
      blur,
      saturate
    })
    setFilterId(id)
    return () => releaseLensFilter(filterKey)
  }, [filterKey, mapUrl, size, maxMag, blur, saturate])

  const style = useMemo(
    () =>
      filterId
        ? {
            backdropFilter: `url(#${filterId})`,
            // 与标准属性同值一起写，覆盖 .glass-card 等类的 -webkit blur，确保位移生效
            WebkitBackdropFilter: `url(#${filterId})`
          }
        : null,
    [filterId]
  )

  // filterNode 保留在返回值里是为了不改调用方结构；滤镜定义现在挂在全局 defs 上
  return { elRef, style, filterNode: null }
}
