// @ts-nocheck
'use client'

/**
 * 全局 SVG 滤镜宿主 + 几何去重。
 *
 * 之前每块玻璃各自渲染一份 <filter>（含同一条 feImage data URL）：
 * 首页 5 块玻璃 = 5 条滤镜图，各自解码一份位移图纹理。
 * 尺寸/圆角/参数完全相同的玻璃（同宽的卡片、左右侧栏）本该共用同一条滤镜，
 * 这里按 key 去重，引用计数为 0 时才移除。
 *
 * 只减少重复的滤镜图与纹理，不改位移量、不改区域 —— 视觉输出与逐元素渲染一致。
 */

const HOST_ID = 'glass-lens-defs'
const entries = new Map() // key -> { id, count, node }
let uid = 0

function host () {
  if (typeof document === 'undefined') return null
  let svg = document.getElementById(HOST_ID)
  if (!svg) {
    svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    svg.setAttribute('id', HOST_ID)
    svg.setAttribute('aria-hidden', 'true')
    svg.setAttribute('width', '0')
    svg.setAttribute('height', '0')
    svg.style.position = 'absolute'
    svg.style.pointerEvents = 'none'
    svg.style.width = '0'
    svg.style.height = '0'
    document.body.appendChild(svg)
  }
  return svg
}

function build (id, { url, w, h, maxMag, blur, saturate }) {
  const SVG = 'http://www.w3.org/2000/svg'
  const filter = document.createElementNS(SVG, 'filter')
  filter.setAttribute('id', id)
  filter.setAttribute('colorInterpolationFilters', 'sRGB')

  const feImage = document.createElementNS(SVG, 'feImage')
  feImage.setAttribute('href', url)
  feImage.setAttribute('x', '0')
  feImage.setAttribute('y', '0')
  feImage.setAttribute('width', String(w))
  feImage.setAttribute('height', String(h))
  feImage.setAttribute('result', 'map')
  feImage.setAttribute('preserveAspectRatio', 'none')
  filter.appendChild(feImage)

  const disp = document.createElementNS(SVG, 'feDisplacementMap')
  disp.setAttribute('in', 'SourceGraphic')
  disp.setAttribute('in2', 'map')
  disp.setAttribute('scale', String(maxMag * 2))
  disp.setAttribute('xChannelSelector', 'R')
  disp.setAttribute('yChannelSelector', 'G')
  filter.appendChild(disp)

  if (blur > 0) {
    const b = document.createElementNS(SVG, 'feGaussianBlur')
    b.setAttribute('stdDeviation', String(blur))
    filter.appendChild(b)
  }
  if (saturate !== 1) {
    const m = document.createElementNS(SVG, 'feColorMatrix')
    m.setAttribute('type', 'saturate')
    m.setAttribute('values', String(saturate))
    filter.appendChild(m)
  }
  return filter
}

/**
 * 取得（或创建）某个几何 + 参数的滤镜 id。调用方负责成对调用 releaseLensFilter。
 */
export function acquireLensFilter (key, opts) {
  const exist = entries.get(key)
  if (exist) {
    exist.count += 1
    return exist.id
  }
  const svg = host()
  if (!svg) return ''
  const id = `glass-lens-${++uid}`
  const node = build(id, opts)
  svg.appendChild(node)
  entries.set(key, { id, count: 1, node })
  return id
}

export function releaseLensFilter (key) {
  const e = entries.get(key)
  if (!e) return
  e.count -= 1
  if (e.count > 0) return
  try {
    e.node.parentNode && e.node.parentNode.removeChild(e.node)
  } catch (err) {
    /* 节点已被清理 */
  }
  entries.delete(key)
}
