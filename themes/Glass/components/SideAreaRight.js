import { useGlobal } from '@/lib/global'
import CONFIG from '../config'
import { siteConfig } from '@/lib/config'
import { useRouter } from 'next/router'
import SearchInput from './SearchInput'
import TagGroups from './TagGroups'
import CategoryGroup from './CategoryGroup'
import SmartLink from '@/components/SmartLink'
import Announcement from './Announcement'
import GlassScrollContainer from './GlassScrollContainer'
import { useLensBackdrop } from './useLensBackdrop'

const Section = ({ title, href, children }) => (
  <section className='mt-5 border-t border-[color:var(--glass-border)] pt-4'>
    <div className='mb-3 flex items-baseline justify-between'>
      <h3 className='glass-spine text-[12px] font-medium text-[color:var(--ink-2)]'>{title}</h3>
      {href && (
        <SmartLink
          href={href}
          className='text-[11px] text-[color:var(--ink-3)] transition-colors hover:text-[color:var(--ink-1)]'>
          全部
        </SmartLink>
      )}
    </div>
    {children}
  </section>
)

const SideAreaRight = (props) => {
  const {
    tags,
    currentTag,
    categories,
    currentCategory,
    slot,
    notice,
    latestPosts
  } = props
  const { locale } = useGlobal()
  const router = useRouter()
  // 右侧栏玻璃：同一套透镜参数，保证左右两侧折射一致
  const lens = useLensBackdrop({ refractionHeight: 16, maxMag: 32, blur: 6, saturate: 1.4 })

  return (
    <aside className='ml-4 hidden w-72 shrink-0 xl:block xl:ml-8'>
      <div
        ref={lens.elRef}
        className='glass-sidebar sticky top-6 px-5 py-5'
        style={lens.style || undefined}>
        {lens.filterNode}
        {siteConfig('LIQUID_MENU_SEARCH', null, CONFIG) && (
          <SearchInput
            {...props}
            compact
            onSearch={(key) => {
              if (key) {
                router.push({ pathname: '/search/' + key })
              }
            }}
          />
        )}

        {notice && <Announcement post={notice} />}

        {siteConfig('LIQUID_SCROLL_CONTAINER', true, CONFIG) && (
          <Section title={locale.COMMON?.LATEST_POSTS || '最新发布'}>
            <GlassScrollContainer
              height={232}
              items={(latestPosts || []).slice(0, 12).map(p => ({
                key: p.id,
                title: p.title,
                subtitle: p.date?.start_date,
                linkText: '阅读',                href: p.href
              }))}
            />
          </Section>
        )}

        {slot}

        {siteConfig('LIQUID_MENU_CATEGORY', null, CONFIG) && categories && (
          <Section title={locale.COMMON.CATEGORY} href='/category'>
            <CategoryGroup currentCategory={currentCategory} categories={categories} />
          </Section>
        )}

        {siteConfig('LIQUID_MENU_TAG', null, CONFIG) && tags && (
          <Section title={locale.COMMON.TAGS} href='/tag'>
            <TagGroups tags={tags} currentTag={currentTag} />
          </Section>
        )}
      </div>
    </aside>
  )
}

export default SideAreaRight
