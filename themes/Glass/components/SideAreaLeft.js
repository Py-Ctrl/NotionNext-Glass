import LazyImage from '@/components/LazyImage'
import { siteConfig } from '@/lib/config'
import { useRouter } from 'next/router'
import DarkModeButton from './DarkModeButton'
import SocialButton from './SocialButton'
import RandomPostButton from './RandomPostButton'
import dynamic from 'next/dynamic'
import { useLensBackdrop } from './useLensBackdrop'

const Live2D = dynamic(() => import('@/components/Live2D'), { ssr: false })

/**
 * 左栏：身份 + 两个入口 + 联系方式 + 宠物。
 * 之前是头像居中、月亮按钮居中、「随便逛逛」整宽、RSS 单独一行、宠物再占一大块 —— 五段居中堆叠，
 * 每一段都在争注意力。这里改成正常的名片结构：横向头像块，下面用发丝线分组。
 */
const SideAreaLeft = (props) => {
  const { siteInfo } = props
  const router = useRouter()
  // 左侧栏玻璃：SVG 透镜折射（16dp 折射高度 / 32 位移 / 6px 模糊 / 饱和 1.4）
  const lens = useLensBackdrop({ refractionHeight: 16, maxMag: 32, blur: 6, saturate: 1.4 })

  return (
    <aside className='mr-1 hidden w-56 shrink-0 lg:block xl:mr-2 xl:w-60'>
      <div
        ref={lens.elRef}
        className='glass-sidebar sticky top-6 px-5 py-5'
        style={lens.style || undefined}>
        {lens.filterNode}
        {/* 身份 */}
        <div className='flex items-center gap-3'>
          <div
            className='h-11 w-11 shrink-0 cursor-pointer overflow-hidden rounded-full bg-[color:var(--paper-inset)] ring-1 ring-[color:var(--glass-border)] transition-opacity hover:opacity-85'
            onClick={() => router.push('/')}>
            <LazyImage
              priority={true}
              src={siteInfo?.icon}
              className='h-full w-full object-contain'
              width={44}
              height={44}
              alt={siteConfig('AUTHOR')}
            />
          </div>
          <div className='min-w-0'>
            <div className='truncate text-[14px] font-medium text-[color:var(--ink-1)]'>
              {siteConfig('AUTHOR')}
            </div>
            <div className='mt-0.5 line-clamp-2 text-[12px] leading-[1.6] text-[color:var(--ink-3)]'>
              {siteConfig('BIO')}
            </div>
          </div>
        </div>

        {/* 入口 */}
        <div className='mt-4 border-t border-[color:var(--glass-border)] pt-2'>
          <RandomPostButton latestPosts={props?.latestPosts} />
          <div className='flex h-9 items-center justify-between'>
            <span className='text-[13px] font-medium text-[color:var(--ink-1)]'>明暗</span>
            <DarkModeButton plain />
          </div>
        </div>

        {/* 联系方式 */}
        <div className='mt-3 border-t border-[color:var(--glass-border)] pt-4'>
          <SocialButton />
        </div>

        {/* 宠物挂件：保留，压到 96px 宽、去掉外圈的重量 */}
        <div className='mt-4 flex justify-center opacity-90'>
          <div className='w-24'>
            <Live2D />
          </div>
        </div>
      </div>
    </aside>
  )
}

export default SideAreaLeft
