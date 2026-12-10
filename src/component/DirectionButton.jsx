import React from 'react'
import { getDirectionUrl } from '../utils/getDirectionUrl'

const DirectionIcon = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.8'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='m3 11 19-9-9 19-2-8-8-2Z' />
  </svg>
)

const ExternalLinkIcon = ({ size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.8'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M7 17 17 7' />
    <path d='M7 7h10v10' />
  </svg>
)

const DirectionButton = ({
  spot,
  variant = 'compact'
}) => {
  const directionUrl = getDirectionUrl(spot)

  const full = variant === 'full'

  const baseClass =
    'inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap font-medium transition duration-200'

  const styleClass = full
    ? 'min-h-10 w-full rounded-lg bg-[#FEE500] px-3 py-2.5 text-xs text-[#191919] hover:bg-[#F0D900]'
    : 'min-h-8 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-blue-600 hover:border-blue-300 hover:bg-blue-50'

  if (!directionUrl) {
    return (
      <button
        type='button'
        disabled
        className={`${baseClass} ${
          full ? 'w-full min-h-10' : 'min-h-8'
        } cursor-not-allowed rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1.5 text-[11px] text-slate-400`}
      >
        <DirectionIcon />
        길찾기 불가
      </button>
    )
  }

  return (
    <a
      href={directionUrl}
      target='_blank'
      rel='noopener noreferrer'
      aria-label={`${spot.name} 카카오맵 길찾기 새 창에서 열기`}
      title='카카오맵 길찾기'
      onClick={e => e.stopPropagation()}
      className={`${baseClass} ${styleClass} active:scale-[0.97]`}
    >
      <DirectionIcon size={full ? 15 : 13} />

      <span>
        {full ? '카카오맵 길찾기' : '길찾기'}
      </span>

      <ExternalLinkIcon size={full ? 13 : 11} />
    </a>
  )
}

export default DirectionButton