// @ts-nocheck
'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * GlassSearch —— 移植自 LiquidGlass-Vue / GlassSearch.vue 的外观（MIT）。
 *
 * 上游是一整套命令面板（多数据源、droplet 分层、弹簧展开）。本站只需要一个
 * "玻璃搜索框"：48px 胶囊、内嵌搜索图标、聚焦时描边亮起、可清空、键盘 Enter 触发。
 * 命令面板那部分不移植 —— 我们的搜索要么跳 /search/<词>，要么交给 Algolia 模态。
 *
 * @param {string}   placeholder
 * @param {string}   defaultValue
 * @param {function} onSearch       Enter 或点击清空后的回调
 * @param {string}   shortcut       右侧快捷键提示（如 'Ctrl K'）
 * @param {boolean}  asButton       只作为入口（点了打开模态），不渲染真实输入框
 * @param {function} onOpen          asButton 时的点击回调
 */
const GlassSearch = ({
  placeholder = '搜索',
  defaultValue = '',
  onSearch,
  shortcut,
  asButton = false,
  onOpen,
  className = '',
  ariaLabel
}) => {
  const inputRef = useRef(null)
  const [value, setValue] = useState(defaultValue || '')
  const [focused, setFocused] = useState(false)

  useEffect(() => {
    setValue(defaultValue || '')
  }, [defaultValue])

  const submit = () => {
    if (onSearch) onSearch((inputRef.current?.value ?? value).trim())
  }

  if (asButton) {
    return (
      <button
        type='button'
        onClick={onOpen}
        aria-label={ariaLabel || placeholder}
        className={`g-search w-full cursor-pointer text-left ${className}`}>
        <svg className='g-search-icon' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
          <circle cx='11' cy='11' r='6.5' />
          <path d='M16 16l4.5 4.5' strokeLinecap='round' />
        </svg>
        <span className='g-search-placeholder'>{placeholder}</span>
        {shortcut && <kbd className='g-search-kbd'>{shortcut}</kbd>}
      </button>
    )
  }

  return (
    <div
      className={`g-search ${focused ? 'is-focused' : ''} ${className}`}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}>
      <svg className='g-search-icon' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8'>
        <circle cx='11' cy='11' r='6.5' />
        <path d='M16 16l4.5 4.5' strokeLinecap='round' />
      </svg>
      <input
        ref={inputRef}
        type='search'
        value={value}
        placeholder={placeholder}
        aria-label={ariaLabel || placeholder}
        className='g-search-input'
        onChange={e => {
          setValue(e.target.value)
        }}
        onKeyUp={e => {
          if (e.key === 'Enter') submit()
          if (e.key === 'Escape') {
            setValue('')
            if (inputRef.current) inputRef.current.value = ''
          }
        }}
      />
      {value ? (
        <button
          type='button'
          aria-label='清空'
          className='g-search-clear'
          onClick={() => {
            setValue('')
            if (inputRef.current) {
              inputRef.current.value = ''
              inputRef.current.focus()
            }
          }}>
          <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.25' strokeLinecap='round'>
            <path d='M7 7l10 10M17 7 7 17' />
          </svg>
        </button>
      ) : (
        shortcut && <kbd className='g-search-kbd'>{shortcut}</kbd>
      )}
    </div>
  )
}

export default GlassSearch
