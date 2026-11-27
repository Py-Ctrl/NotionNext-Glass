import TwikooCommentCount from '@/components/TwikooCommentCount'
import LazyImage from '@/components/LazyImage'
import SmartLink from '@/components/SmartLink'
import { formatDateFmt } from '@/lib/utils/formatDate'
import CONFIG from '../config'
import { siteConfig } from '@/lib/config'
import { useLensBackdrop } from './useLensBackdrop'

/**
 * 文章卡，三档形态：
 *   hero —— 首页第一篇。封面满血在上，标题用衬线大字，是整页唯一的"作品"位。
 *   row  —— 后续文章。一行一条，缩略图靠右，用发丝线分隔，堆在一张纸里（由列表组件提供）。
 *   grid —— 用户切到"网格"排列时的紧凑卡。
 *
 * 之前的实现把 Notion blockMap 整篇渲染进列表卡里，等于每张卡再画一遍正文和封面，
 * 于是出现重影、巨大空白和一条不落地的"文章详情"按钮。这里全部去掉：
 * 列表只负责标题、元信息、摘要三件事。
 */
const Meta = ({ post, className = '' }) => (
  <div
    className={`flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] leading-none ${className}`}>
    {post.category && (
      <SmartLink
        href={`/category/${post.category}`}
        className='text-[color:var(--glass-accent-rgb)] transition-colors hover:text-[color:var(--glass-accent-deep-rgb)]'>
        {post.category}
      </SmartLink>
    )}
    <SmartLink
      href={`/archive#${formatDateFmt(post?.publishDate, 'yyyy-MM')}`}
      className='text-[color:var(--ink-3)] transition-colors hover:text-[color:var(--ink-1)]'>
      {post.date?.start_date}
    </SmartLink>
    {post.tagItems?.length > 0 && (
      <span className='text-[color:var(--ink-3)]'>
        {post.tagItems.slice(0, 2).map(t => t.name).join(' / ')}
      </span>
    )}
    <TwikooCommentCount post={post} className='text-[color:var(--ink-3)]' />
  </div>
)

const Cover = ({ post, className = '', ratio = '' }) => {
  if (!siteConfig('LIQUID_POST_LIST_COVER', null, CONFIG) || !post?.pageCoverThumbnail) {
    return null
  }
  return (
    <SmartLink href={post?.href} className={`block overflow-hidden ${className}`}>
      <div className={`relative w-full overflow-hidden bg-[color:var(--paper-inset)] ${ratio}`}>
        <LazyImage
          className='h-full w-full object-cover'
          src={post?.pageCoverThumbnail}
          alt={post.title}
          loading='lazy'
        />
      </div>
    </SmartLink>
  )
}

const Coverless = ({ post }) => (
  <span className='flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[color:var(--glass-border)] font-mono text-[11px] text-[color:var(--ink-3)]'>
    {post.title?.trim().slice(0, 1) || '·'}
  </span>
)

const BlogPostCard = ({ post, variant = 'row' }) => {
  // 两张卡各挂一套 SVG feDisplacementMap 透镜：静止即满强度边缘折射，
  // 折射的是卡片背后的壁纸和相邻内容 —— 这是 Glass 主题的核心材质，
  // 不能用 CSS blur 顶替（blur 只是 Safari 等的回退）。
  const heroLens = useLensBackdrop({ refractionHeight: 16, maxMag: 32, blur: 6, saturate: 1.4 })
  const gridLens = useLensBackdrop({ refractionHeight: 16, maxMag: 32, blur: 6, saturate: 1.4 })

  if (!post) return null

  if (variant === 'hero') {
    return (
      <article
        ref={heroLens.elRef}
        className='glass-post-item group'
        style={heroLens.style || undefined}>
        {heroLens.filterNode}
        <Cover post={post} ratio='aspect-[16/9] sm:aspect-[2/1]' />
        <div className='px-5 py-6 sm:px-8 sm:py-8'>
          <SmartLink href={post?.href} className='block'>
            <h2 className='glass-display text-[24px] leading-[1.35] transition-colors group-hover:text-[color:var(--glass-accent-rgb)] sm:text-[30px]'>
              {post.title}
            </h2>
          </SmartLink>
          <Meta post={post} className='mt-3' />
          {post.summary && (
            <p className='mt-4 line-clamp-3 text-[15px] leading-[1.9] text-[color:var(--ink-2)]'>
              {post.summary}
            </p>
          )}
          <div className='mt-7 flex items-center justify-between border-t border-[color:var(--glass-border)] pt-4'>
            <SmartLink
              href={post?.href}
              className='inline-flex items-center gap-1.5 text-[13px] text-[color:var(--glass-accent-deep-rgb)] transition-colors hover:text-[color:var(--glass-accent-rgb)]'>
              阅读
              <svg viewBox='0 0 16 16' className='h-3 w-3' fill='none' stroke='currentColor' strokeWidth='1.5'>
                <path d='M3 8h9M8.5 4.5 12 8l-3.5 3.5' />
              </svg>
            </SmartLink>
            <span className='font-mono text-[11px] text-[color:var(--ink-3)]'>
              {formatDateFmt(post?.publishDate, 'yyyy')}
            </span>
          </div>
        </div>
      </article>
    )
  }

  if (variant === 'grid') {
    return (
      <article
        ref={gridLens.elRef}
        className='glass-post-item group flex flex-col'
        style={gridLens.style || undefined}>
        {gridLens.filterNode}
        <Cover post={post} ratio='aspect-[4/3]' />
        <div className='flex flex-1 flex-col px-5 py-4'>
          <Meta post={post} />
          <SmartLink href={post?.href} className='mt-2 block'>
            <h3 className='glass-display text-[17px] leading-[1.45] transition-colors group-hover:text-[color:var(--glass-accent-rgb)]'>
              {post.title}
            </h3>
          </SmartLink>
        </div>
      </article>
    )
  }

  // row：列表里的一行，不是一张卡
  return (
    <div className='group flex items-start gap-4 border-b border-[color:var(--glass-border)] px-5 py-4 transition-colors last:border-b-0 hover:bg-[color:var(--paper-inset)] sm:px-6 sm:py-5'>
      <div className='min-w-0 flex-1'>
        <SmartLink href={post?.href} className='block'>
          <h3 className='glass-display text-[16px] leading-[1.5] transition-colors group-hover:text-[color:var(--glass-accent-rgb)] sm:text-[17px]'>
            {post.title}
          </h3>
        </SmartLink>
        {post.summary && (
          <p className='mt-1.5 line-clamp-1 text-[13px] leading-[1.7] text-[color:var(--ink-2)]'>
            {post.summary}
          </p>
        )}
        <Meta post={post} className='mt-2.5' />
      </div>
      {post?.pageCoverThumbnail ? (
        <SmartLink
          href={post?.href}
          className='relative block h-[64px] w-[96px] shrink-0 overflow-hidden rounded-md bg-[color:var(--paper-inset)] sm:h-[72px] sm:w-[112px]'>
          <LazyImage
            className='h-full w-full object-cover'
            src={post.pageCoverThumbnail}
            alt={post.title}
            loading='lazy'
          />
        </SmartLink>
      ) : (
        <Coverless post={post} />
      )}
    </div>
  )
}

export default BlogPostCard
