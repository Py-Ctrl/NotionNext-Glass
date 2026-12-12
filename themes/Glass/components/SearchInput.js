import { useEffect, useRef } from 'react'
import { useRouter } from 'next/router'
import { useGlobal } from '@/lib/global'
import { siteConfig } from '@/lib/config'
import GlassSearch from './GlassSearch'

/**
 * 搜索入口。占位文字只写「搜索」，不写「搜索文章」—— 位置已经说明了它搜什么。
 * 配了 Algolia 时这里只是一个按钮，真正的输入框在玻璃搜索模态里；
 * 否则退回真输入框，回车跳 /search/<关键词>。
 */
const SearchInput = ({ currentTag, keyword, onSearch, searchModal }) => {
  const { locale } = useGlobal()
  const router = useRouter()
  const label = currentTag ? `${locale.SEARCH.TAGS} #${currentTag}` : '搜索'

  // GlassSearchModal 在没配 Algolia 时会直接 return <></>（见它的第 144 行），
  // 所以不能盲挂入口 —— 没配 Algolia 就走内联输入框，Ctrl K 聚焦它。
  if (siteConfig('ALGOLIA_APP_ID') && searchModal) {
    return (
      <GlassSearch
        asButton
        placeholder={label}
        shortcut='Ctrl K'
        onOpen={() => searchModal.current?.openSearch()}
      />
    )
  }

  return (
    <GlassSearch
      placeholder={label}
      shortcut='Ctrl K'
      defaultValue={keyword}
      onSearch={key => {
        if (onSearch) {
          onSearch(key)
          return
        }
        router.push({ pathname: key ? '/search/' + key : '/' })
      }}
    />
  )
}

export default SearchInput
