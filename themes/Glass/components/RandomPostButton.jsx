import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'

/**
 * 随机跳转到一篇文章。做成侧栏里的一行入口，不再是一个整宽玻璃按钮 ——
 * 它只是「换一篇看看」，够不上首屏的主按钮。
 */
export default function RandomPostButton({ latestPosts }) {
  const router = useRouter()
  const { locale } = useGlobal()

  const handleClick = () => {
    if (!latestPosts || latestPosts.length === 0) {
      router.push('/')
      return
    }
    const randomIndex = Math.floor(Math.random() * latestPosts.length)
    const randomPost = latestPosts[randomIndex]
    router.push(`${siteConfig('SUB_PATH', '')}/${randomPost?.slug}`)
  }

  return (
    <button
      type='button'
      onClick={handleClick}
      className='group flex h-9 w-full items-center justify-between text-[13px] text-[color:var(--ink-2)] transition-colors hover:text-[color:var(--ink-1)]'>
      <span>{locale.MENU?.WALK_AROUND || '随便逛逛'}</span>
      <i className='fas fa-shuffle text-[11px] text-[color:var(--ink-3)] transition-colors group-hover:text-[color:var(--glass-accent-rgb)]' />
    </button>
  )
}
