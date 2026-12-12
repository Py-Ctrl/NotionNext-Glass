import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'
import BlogPostCard from './BlogPostCard'
import BlogPostListEmpty from './BlogPostListEmpty'
import { usePostListLayout } from './usePostListLayout'
import GlassButton from './GlassButton'
import GlassCard from './GlassCard'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'

const BlogPostListScroll = ({ posts = [] }) => {
  const { locale } = useGlobal()
  const router = useRouter()
  const { layout } = usePostListLayout()
  const [currentPage, setCurrentPage] = useState(1)
  const [showLoadMore, setShowLoadMore] = useState(true)
  const pageSize = siteConfig('POSTS_PER_PAGE', 6, CONFIG)
  const isGrid = layout === 'hover'

  const postsToShow = posts.slice(0, currentPage * pageSize)
  // 列表模式：第一篇做「作品位」，其余收进一张纸里按行排
  const [lead, ...rest] = postsToShow

  useEffect(() => {
    setCurrentPage(1)
    setShowLoadMore(true)
  }, [router.asPath])

  const loadMore = () => {
    const nextPage = currentPage + 1
    setCurrentPage(nextPage)
    if (nextPage * pageSize >= posts.length) {
      setShowLoadMore(false)
    }
  }

  if (!posts || posts.length === 0) {
    return <BlogPostListEmpty />
  }

  return (
    <div className='w-full'>
      {isGrid ? (
        <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-3'>
          {postsToShow.map(post => (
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

      {showLoadMore && postsToShow.length < posts.length && (
        <div className='flex justify-center pt-8'>
          <GlassButton onClick={loadMore} size='md' iconEnd={<span aria-hidden='true'>↓</span>}>
            {locale.COMMON.MORE || '加载更多'}
          </GlassButton>
        </div>
      )}
    </div>
  )
}

export default BlogPostListScroll
