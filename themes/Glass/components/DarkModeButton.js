import { useGlobal } from '@/lib/global'
import { saveDarkModeToLocalStorage } from '@/themes/theme'

const DarkModeButton = ({ plain = false }) => {
  const { isDarkMode, updateDarkMode } = useGlobal()

  const handleChangeDarkMode = () => {
    const newStatus = !isDarkMode
    saveDarkModeToLocalStorage(newStatus)
    updateDarkMode(newStatus)
    const htmlElement = document.getElementsByTagName('html')[0]
    htmlElement.classList?.remove(newStatus ? 'light' : 'dark')
    htmlElement.classList?.add(newStatus ? 'dark' : 'light')
  }

  // plain：侧栏里那一个 28px 的安静图标键，不要玻璃胶囊（胶囊在纸面上像一块白色鹅卵石）
  if (plain) {
    return (
      <button
        onClick={handleChangeDarkMode}
        title={isDarkMode ? '切换浅色模式' : '切换深色模式'}
        aria-label={isDarkMode ? '切换浅色模式' : '切换深色模式'}
        className='flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[color:var(--ink-3)] transition-colors hover:bg-[color:var(--paper-inset)] hover:text-[color:var(--ink-1)]'>
        <i className={`text-[12px] ${isDarkMode ? 'fas fa-sun' : 'fas fa-moon'}`} />
      </button>
    )
  }

  return (
    <button
      onClick={handleChangeDarkMode}
      className='liquid-glass-toggle cursor-pointer select-none relative overflow-hidden'
      title={isDarkMode ? '切换浅色模式' : '切换深色模式'}>
      <span className='liquid-glass-toggle-inner'>
        {isDarkMode ? (
          <i className='fas fa-sun text-yellow-400 text-sm' />
        ) : (
          <i className='fas fa-moon text-liquid-700 text-sm' />
        )}
      </span>
    </button>
  )
}

export default DarkModeButton
