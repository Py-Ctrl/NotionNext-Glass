import BlogPostCard from './BlogPostCard'
import BlogPostListEmpty from './BlogPostListEmpty'
import PaginationNumber from './PaginationNumber'
import { usePostListLayout } from './usePostListLayout'
import GlassCard from './GlassCard'

/**
 * 分页模式的列表：结构跟滚动模式一致 —— 第一篇做作品位，其余收进一张纸里按行排。
 * 之前是 N 张等宽同构卡堆叠，最像模板的地方就在这。
 */
const BlogPostListPage = ({ posts = [], page, totalPage }) => {
  const { layout } = usePostListLayout()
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
            <GlassCard className='overflow-hidden'>
              {rest.map(post => (
                <BlogPostCard key={post.id} post={post} variant='row' />
              ))}
            </GlassCard>
          )}
        </div>
      )}
      <PaginationNumber page={page} totalPage={totalPage} />
    </div>
  )
}

export default BlogPostListPage
