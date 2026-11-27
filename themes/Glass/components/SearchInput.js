import { useRouter } from 'next/router'
import { useGlobal } from '@/lib/global'
import { useRef, useState } from 'react'
import { siteConfig } from '@/lib/config'

/**
 * 搜索入口。占位文字只写「搜索」，不写「搜索文章」—— 位置已经说明了它搜什么。
 * 配了 Algolia 时这里只是一个按钮，真正的输入框在玻璃搜索模态里；
 * 否则退回真输入框，回车跳 /search/<关键词>。
 */
const SearchInput = ({ currentTag, keyword, onSearch, searchModal }) => {
  const { locale } = useGlobal()
  const router = useRouter()
  const fallbackRef = useRef(null)
  const [showClean, setShowClean] = useState(false)

  const label = currentTag ? `${locale.SEARCH.TAGS} #${currentTag}` : '搜索'

  if (siteConfig('ALGOLIA_APP_ID') && searchModal) {
    return (
      <button
        type='button'
        onClick={() => searchModal.current?.openSearch()}
        aria-label={label}
        className='glass-search flex h-9 w-full cursor-pointer items-center gap-2 px-3 text-left'>
        <i className='fas fa-search text-[11px] text-[color:var(--ink-3)]' />
        <span className='flex-1 truncate text-[13px] text-[color:var(--ink-3)]'>{label}</span>
        <kbd className='rounded border border-[color:var(--glass-border)] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[color:var(--ink-3)]'>
          Ctrl K
        </kbd>
      </button>
    )
  }

  const doSearch = key => {
    if (onSearch) {
      onSearch(key)
      return
    }
    router.push({ pathname: key ? '/search/' + key : '/' })
  }

  const handleFallbackKeyUp = e => {
    if (e.keyCode === 13) {
      doSearch(fallbackRef.current?.value || '')
    } else if (e.keyCode === 27) {
      if (fallbackRef.current) fallbackRef.current.value = ''
      setShowClean(false)
    }
  }

  return (
    <div className='glass-search flex h-9 w-full items-center gap-2 px-3'>
      <i className='fas fa-search text-[11px] text-[color:var(--ink-3)]' />
      <input
        ref={fallbackRef}
        type='text'
        placeholder={label}
        aria-label={label}
        className='w-full bg-transparent text-[13px] text-[color:var(--ink-1)] outline-none placeholder:text-[color:var(--ink-3)]'
        onKeyUp={handleFallbackKeyUp}
        onChange={e => setShowClean(!!e.target.value)}
        defaultValue={keyword || ''}
      />
      {showClean && (
        <i
          className='fas fa-times cursor-pointer text-[11px] text-[color:var(--ink-3)] hover:text-[color:var(--ink-1)]'
          onClick={() => {
            if (fallbackRef.current) {
              fallbackRef.current.value = ''
              setShowClean(false)
            }
          }}
        />
      )}
    </div>
  )
}

export default SearchInput
