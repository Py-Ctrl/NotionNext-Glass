import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'

/**
 * 分页：一排安静的序号。
 * 之前每页号都是一个玻璃按钮（GlassButton），当前页还是「蓝色」实心球 ——
 * 一页里最黑的东西变成了翻页器。
 */
const PaginationNumber = ({ page, totalPage }) => {
  const router = useRouter()
  const { locale } = useGlobal()
  const currentPage = page || 1

  if (!totalPage || totalPage <= 1) return null

  const maxVisible = 5
  let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
  let end = Math.min(totalPage, start + maxVisible - 1)
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1)
  }
  const pages = []
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }

  const goToPage = (p) => {
    if (p === 1) router.push('/')
    else router.push(`/page/${p}`)
  }

  const num = (p, label = String(p)) => (
    <button
      key={`p-${p}`}
      type='button'
      onClick={() => goToPage(p)}
      aria-current={p === currentPage ? 'page' : undefined}
      className={`h-8 min-w-8 rounded-md px-2 font-mono text-[13px] transition-colors ${
        p === currentPage
          ? 'bg-[color:var(--paper-bg)] text-[color:var(--ink-1)] shadow-[0_0_0_1px_var(--glass-border)]'
          : 'text-[color:var(--ink-2)] hover:bg-[color:var(--paper-inset)] hover:text-[color:var(--ink-1)]'
      }`}>
      {label}
    </button>
  )

  const arrow = (p, label) => (
    <button
      key={`a-${p}`}
      type='button'
      onClick={() => goToPage(p)}
      aria-label={label === '<' ? (locale.COMMON.PREV || '上一页') : (locale.COMMON.NEXT || '下一页')}
      className='flex h-8 w-8 items-center justify-center rounded-md text-[color:var(--ink-3)] transition-colors hover:bg-[color:var(--paper-inset)] hover:text-[color:var(--ink-1)]'>
      <svg viewBox='0 0 16 16' className='h-3.5 w-3.5' fill='none' stroke='currentColor' strokeWidth='1.5'>
        <path d={label === '<' ? 'M9.5 3.5 5 8l4.5 4.5' : 'M6.5 3.5 11 8l-4.5 4.5'} />
      </svg>
    </button>
  )

  return (
    <nav className='mb-4 mt-8 flex flex-wrap items-center justify-center gap-1'>
      {currentPage > 1 && arrow(currentPage - 1, '<')}
      {start > 1 && (
        <>
          {num(1)}
          {start > 2 && <span className='px-1 font-mono text-[12px] text-[color:var(--ink-3)]'>…</span>}
        </>
      )}
      {pages.map(p => num(p))}
      {end < totalPage && (
        <>
          {end < totalPage - 1 && <span className='px-1 font-mono text-[12px] text-[color:var(--ink-3)]'>…</span>}
          {num(totalPage)}
        </>
      )}
      {currentPage < totalPage && arrow(currentPage + 1, '>')}
    </nav>
  )
}

export default PaginationNumber
