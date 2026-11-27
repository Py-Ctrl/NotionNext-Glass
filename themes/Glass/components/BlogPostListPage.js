import BlogPostCard from './BlogPostCard'
import BlogPostListEmpty from './BlogPostListEmpty'
import PaginationNumber from './PaginationNumber'
import { usePostListLayout } from './usePostListLayout'
import { useLensBackdrop } from './useLensBackdrop'

/**
 * 分页模式的列表：结构跟滚动模式一致 —— 第一篇做作品位，其余收进一张纸里按行排。
 * 之前是 N 张等宽同构卡堆叠，最像模板的地方就在这。
 */
const BlogPostListPage = ({ posts = [], page, totalPage }) => {
  const { layout } = usePostListLayout()
  const listLens = useLensBackdrop({ refractionHeight: 16, maxMag: 32, blur: 6, saturate: 1.4 })
  if (!posts || posts.length === 0) {
    return <BlogPostListEmpty />
  }
  const isGrid = layout === 'hover'
  const [lead, ...rest] = posts

  return (
    <div className='w-full'>
      {isGrid ? (
        <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3'>
          {posts.map(post => (
            <BlogPostCard key={post.id} post={post} variant='grid' />
          ))}
        </div>
      ) : (
        <div className='space-y-4'>
          <BlogPostCard post={lead} variant='hero' />
          {rest.length > 0 && (
            <div
              ref={listLens.elRef}
              className='glass-paper overflow-hidden'
              style={listLens.style || undefined}>
              {listLens.filterNode}
              {rest.map(post => (
                <BlogPostCard key={post.id} post={post} variant='row' />
              ))}
            </div>
          )}
        </div>
      )}
      <PaginationNumber page={page} totalPage={totalPage} />
    </div>
  )
}

export default BlogPostListPage
