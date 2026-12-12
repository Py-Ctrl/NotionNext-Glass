import { useState } from 'react'
import { useGlobal } from '@/lib/global'
import GlassButton from './GlassButton'
import GlassInput from './GlassInput'
import GlassCard from './GlassCard'

const ArticleLock = ({ validPassword }) => {
  const { locale } = useGlobal()
  const [password, setPassword] = useState('')

  return (
    <GlassCard
      className='mx-auto mt-20 max-w-md p-8 text-center md:p-12'
      /* 密码页背后是文章正文，玻璃太透会把正文残影透上来 → 这一块用更实的纸面 */
      style={{ '--paper-bg': 'rgba(250, 245, 237, 0.86)' }}>
      <div className='text-5xl mb-4'>
        <i className='fas fa-lock text-[color:var(--ink-2)]' />
      </div>
      <h2 className='text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4'>
        {locale.COMMON.PASSWORD || '此文章已加密'}
      </h2>
      <p className='text-sm text-gray-500 dark:text-gray-400 mb-6'>
        {locale.COMMON.PASSWORD_TIPS || '请输入密码访问'}
      </p>
      <GlassInput
        id='password-input'
        type='password'
        placeholder='请输入密码'
        autoFocus
        onChange={setPassword}
        onSubmit={validPassword}
      />
      <GlassButton
        size='lg'
        variant='tinted'
        className='mt-4 w-full'
        onClick={() => validPassword(password.trim())}>
        {locale.COMMON.SUBMIT || '提交'}
      </GlassButton>
    </GlassCard>
  )
}

export { ArticleLock }