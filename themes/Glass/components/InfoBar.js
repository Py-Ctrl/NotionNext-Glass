import { siteConfig } from '@/lib/config'
import { SiteStatsText } from './SiteStatsCard'

/**
 * 顶部悬浮信息栏（仅桌面端）
 *
 * 左侧版权、中间站点统计、右侧搜索入口，一个高度 44 的玻璃条。
 * 玻璃只留在这类"贴在内容之外"的 chrome 上，正文与侧栏用纸面。
 */
const InfoBar = ({ title, searchModal, ...props }) => {
  const currentYear = new Date().getFullYear()
  const since = siteConfig('SINCE')

  return (
    <div
      id='glass-infobar'
      style={{
        position: 'fixed',
        left: '50%',
        transform: 'translateX(-50%)',
        width: 'min(calc(800px * var(--glass-u, 1)), calc(100% - 3rem))'
      }}
      className='glass-card top-3 z-40 hidden h-11 items-center gap-3 rounded-full px-4 lg:flex'>
      <div className='relative z-10 flex items-center gap-2 whitespace-nowrap font-mono text-[11px] text-[color:var(--ink-2)]'>
        <span>
          {since && since !== currentYear ? `${since}–` : ''}
          {currentYear}
        </span>
        <span className='h-3 w-px bg-[color:var(--glass-border)]' />
        <span className='truncate text-[color:var(--ink-2)]'>{title || siteConfig('TITLE')}</span>
      </div>

      <div className='relative z-10 flex min-w-0 flex-1 justify-center'>
        <SiteStatsText compact {...props} />
      </div>

      <button
        type='button'
        onClick={() => searchModal?.current?.openSearch()}
        title='搜索'
        aria-label='搜索'
        className='relative z-10 flex h-7 flex-shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] text-[color:var(--ink-2)] transition-colors hover:bg-[color:var(--paper-inset)] hover:text-[color:var(--ink-1)]'>
        <i className='fas fa-search text-[11px]' />
        搜索
      </button>
    </div>
  )
}

export default InfoBar
