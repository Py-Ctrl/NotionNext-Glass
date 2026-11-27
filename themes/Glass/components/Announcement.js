import { useGlobal } from '@/lib/global'
import NotionPage from '@/components/NotionPage'

/**
 * 公告：侧栏里的一段文字，不是又一张卡。
 * 之前它自带 .glass-card，在已经是一张纸的侧栏里再叠一层玻璃，等于两层边框互相打架。
 */
const Announcement = ({ post }) => {
  const { locale } = useGlobal()
  if (!post) return null

  return (
    <div className='mt-5 border-t border-[color:var(--glass-border)] pt-4'>
      <div className='mb-2 text-[12px] font-medium text-[color:var(--ink-2)]'>
        {locale.COMMON.ANNOUNCEMENT}
      </div>
      <div id='announcement-content' className='text-[13px] leading-[1.8] text-[color:var(--ink-2)]'>
        <NotionPage post={post} />
      </div>
    </div>
  )
}

export default Announcement
