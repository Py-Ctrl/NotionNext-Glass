import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import NotionPage from '@/components/NotionPage'
import WWAds from '@/components/WWAds'
import ArticleCopyright from './ArticleCopyright'
import RecommendPosts from './RecommendPosts'
import BlogAround from './BlogAround'
import Comment from '@/components/Comment'
import ShareBar from '@/components/ShareBar'
import GlassCard from './GlassCard'

const ArticleDetail = (props) => {
  const { post, prev, next, recommendPosts } = props
  const { fullWidth } = useGlobal()


  return (
    <div className={`px-2 ${fullWidth ? '' : 'xl:max-w-4xl 2xl:max-w-6xl'}`}>
      {/* 文章标题区 */}
      <GlassCard className='mb-4 p-4 sm:mb-6 sm:p-6 lg:p-10'>
        <h1 className='text-xl sm:text-2xl md:text-3xl font-bold text-gray-800 dark:text-gray-100'>
          {post?.title}
        </h1>

        <div className='flex flex-wrap items-center gap-2 sm:gap-3 mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400'>
          {post?.date?.start_date && (
            <span>{post.date.start_date}</span>
          )}
          {post?.category && (
            <SmartLink
              href={`/category/${post.category}`}
              className='glass-link'>
              {post.category}
            </SmartLink>
          )}
          {post?.tags && (
            <div className='flex flex-wrap gap-1'>
              {post.tags.map(tag => (
                <SmartLink
                  key={tag}
                  href={`/tag/${encodeURIComponent(tag)}`}
                  className='glass-tag text-xs'>
                  {tag}
                </SmartLink>
              ))}
            </div>
          )}
        </div>
      </GlassCard>

      {/* 广告 */}
      <WWAds orientation='horizontal' className='w-full mb-4 sm:mb-6' />

      {/* 文章内容 */}
      {/* 正文卡不挂透镜：代码块、Mermaid 图表挂在 backdrop-filter 下面时
          滚动会出现重绘闪烁（Chromium 的已知问题），正文用 CSS 模糊就够了 */}
      <GlassCard id='article-wrapper' lens={false} className='p-3 sm:p-4 md:p-8'>
        <NotionPage post={post} />
      </GlassCard>

      {/* 版权声明 */}
      <ArticleCopyright post={post} />

      {/* 分享 */}
      <div className='liquid-glass-share mt-4 sm:mt-6'>
        <ShareBar post={post} />
      </div>

      {/* 前后文章 */}
      {post?.type === 'Post' && (
        <div className='mt-4 sm:mt-6'>
          <BlogAround prev={prev} next={next} />
          <RecommendPosts recommendPosts={recommendPosts} />
        </div>
      )}

      {/* 评论区 — overflow:visible 避免 backdrop-filter+overflow:hidden 阻断 Twikoo 动态渲染；
          glass-comment 见 style.js */}
      {/* 评论区：Twikoo 等动态注入需要 overflow: visible，不能裁切 */}
      <GlassCard
        className='glass-comment mt-4 p-3 sm:mt-6 sm:p-4 md:p-6 mb-24 sm:mb-28'
        style={{ overflow: 'visible' }}>
        <Comment frontMatter={post} />
      </GlassCard>
    </div>
  )
}

export default ArticleDetail