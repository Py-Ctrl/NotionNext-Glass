import { useRouter } from 'next/router'
import SearchInput from './SearchInput'
import { usePostListLayout } from './usePostListLayout'

/**
 * 列表工具条：只有搜索（小屏）和排列切换，不套卡片。
 * 之前这里是一整块玻璃卡，大屏上只剩两个图标 + 一大片空白，成了首屏最空的一条带。
 */
const BlogListBar = (props) => {
  const router = useRouter()
  const { layout, changeLayout } = usePostListLayout()

  return (
    <div className='mb-3 flex items-center justify-between gap-3'>
      {router.asPath !== '/search' && (
        <div className='min-w-0 flex-1 xl:hidden'>
          <SearchInput {...props} />
        </div>
      )}
      <div className='glass-layout-toggle ml-auto shrink-0' role='group' aria-label='排列方式'>
        <button
          type='button'
          title='网格'
          aria-label='网格'
          aria-pressed={layout === 'hover'}
          className={`glass-layout-btn ${layout === 'hover' ? 'active' : ''}`}
          onClick={() => changeLayout('hover')}>
          <i className='fas fa-table-cells-large' />
        </button>
        <button
          type='button'
          title='列表'
          aria-label='列表'
          aria-pressed={layout === 'list'}
          className={`glass-layout-btn ${layout === 'list' ? 'active' : ''}`}
          onClick={() => changeLayout('list')}>
          <i className='fas fa-list-ul' />
        </button>
      </div>
    </div>
  )
}

export default BlogListBar
