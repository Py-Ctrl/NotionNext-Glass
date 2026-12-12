// @ts-nocheck
'use client'

import { useRef, useState } from 'react'

/**
 * GlassInput —— 移植自 LiquidGlass-Vue / GlassInput.vue 的外观（MIT）。
 *
 * 上游有错误胶囊、抖动、清除 droplet 等一整套动效；本站只承接"玻璃输入框"本身：
 * 胶囊形、聚焦时边缘亮起 + 图标/光标着色、可清空、Enter 提交。
 * 密码框只需要这一层，不需要把整条错误动画链也搬进来。
 */
const GlassInput = ({
  id,
  name,
  type = 'text',
  label,
  placeholder = '',
  defaultValue = '',
  autoFocus = false,
  maxLength,
  clearable = true,
  disabled = false,
  error,
  onSubmit,
  onChange,
  className = ''
}) => {
  const inputRef = useRef(null)
  const [value, setValue] = useState(defaultValue || '')
  const [focused, setFocused] = useState(false)

  const emit = v => {
    setValue(v)
    if (onChange) onChange(v)
  }

  return (
    <div className={`g-field ${className}`}>
      {label && (
        <label htmlFor={id} className={`g-field-label ${focused ? 'is-focused' : ''}`}>
          {label}
        </label>
      )}
      <div className={`g-input ${focused ? 'is-focused' : ''} ${error ? 'is-invalid' : ''}`}>
        <input
          id={id}
          ref={inputRef}
          name={name}
          type={type}
          value={value}
          disabled={disabled}
          autoFocus={autoFocus}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-label={label || placeholder}
          className='g-input-native'
          onChange={e => emit(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyUp={e => {
            if (e.key === 'Enter' && onSubmit) onSubmit((inputRef.current?.value ?? value).trim())
          }}
        />
        {clearable && value && !disabled && (
          <button
            type='button'
            aria-label='清空'
            className='g-input-clear'
            onClick={() => {
              emit('')
              inputRef.current?.focus()
            }}>
            <svg viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='2.25' strokeLinecap='round'>
              <path d='M7 7l10 10M17 7 7 17' />
            </svg>
          </button>
        )}
      </div>
      {error && <p className='g-field-error'>{error}</p>}
    </div>
  )
}

export default GlassInput
