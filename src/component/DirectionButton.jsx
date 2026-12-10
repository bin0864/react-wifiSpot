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

  const className = `
    direction-button
    ${
      full
        ? 'direction-button--full'
        : 'direction-button--compact'
    }
  `

  if (!directionUrl) {
    return (
      <button
        type='button'
        disabled
        className={className}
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
      className={className}
    >

      <DirectionIcon
        size={full ? 15 : 13}
      />

      <span>
        {
          full
            ? '카카오맵 길찾기'
            : '길찾기'
        }
      </span>

      <ExternalLinkIcon
        size={full ? 13 : 11}
      />

    </a>
  )
}

export default DirectionButton