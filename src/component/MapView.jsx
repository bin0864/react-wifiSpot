import React, { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import useKakaoLoader from '../hooks/useKakaoLoader'
import { useFavoritesContext } from '../contexts/FavoritesContext'

const EMPTY = []

export const getDirectionUrl = (spot) => {
  if (
    !spot ||
    spot.lat == null ||
    spot.lng == null ||
    String(spot.lat).trim() === '' ||
    String(spot.lng).trim() === ''
  ) {
    return null
  }

  const lat = Number(spot.lat)
  const lng = Number(spot.lng)

  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return null
  }

  const name = [spot.name, spot.branch]
    .filter(Boolean)
    .join(' ') || '목적지'

  return `https://map.kakao.com/link/to/${encodeURIComponent(name)},${lat},${lng}`
}

const HEART_PATH =
  'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z'

const HeartIcon = ({ filled = false, size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill={filled ? 'currentColor' : 'none'}
    stroke='currentColor'
    strokeWidth='1.8'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d={HEART_PATH} />
  </svg>
)

const CloseIcon = ({ size = 16 }) => (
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
    <path d='m6 6 12 12M18 6 6 18' />
  </svg>
)

const DirectionIcon = ({ size = 16 }) => (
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

const ExternalLinkIcon = ({ size = 13 }) => (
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
    <path d='M13 5h6v6' />
    <path d='m19 5-9 9' />
    <path d='M19 13v6H5V5h6' />
  </svg>
)

const createFavoriteBadge = () => {
  const wrapper = document.createElement('div')

  wrapper.style.cssText = `
    position: relative;
    width: 0;
    height: 0;
    pointer-events: none;
  `

  const badge = document.createElement('div')

  badge.style.cssText = `
    position: absolute;
    left: 5px;
    bottom: 25px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 19px;
    height: 19px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 50%;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.12);
    pointer-events: none;
    box-sizing: border-box;
  `

  badge.innerHTML = `
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="#f43f5e"
      stroke="#f43f5e"
      stroke-width="1.8"
      stroke-linejoin="round"
    >
      <path d="${HEART_PATH}" />
    </svg>
  `

  wrapper.appendChild(badge)

  return wrapper
}

const SpotInfo = ({ spot, favorite, onToggle, onClose }) => {
  const categories = Array.isArray(spot.categories)
    ? spot.categories
    : spot.category
      ? [spot.category]
      : []

  const directionUrl = getDirectionUrl(spot)

  return (
    <div className='w-[260px] max-w-[calc(100vw-48px)] pb-10 whitespace-normal'>
      <div className='relative w-full rounded-xl border border-slate-200 bg-white p-3.5 shadow-lg'>

        <div className='flex min-w-0 items-start justify-between gap-2'>
          <h3 className='min-w-0 flex-1 wrap-anywhere pt-1 text-sm font-semibold leading-relaxed text-slate-900'>
            {spot.name}
            {spot.branch && ` ${spot.branch}`}
          </h3>

          <div className='-mr-1 -mt-1 flex shrink-0 items-center gap-0.5'>
            <button
              type='button'
              aria-pressed={favorite}
              aria-label={
                favorite
                  ? '즐겨찾기 해제'
                  : '즐겨찾기 추가'
              }
              title={
                favorite
                  ? '즐겨찾기 해제'
                  : '즐겨찾기 추가'
              }
              onClick={e => {
                e.stopPropagation()
                onToggle()
              }}
              className={`grid h-8 w-8 cursor-pointer place-items-center rounded-lg transition duration-200 active:scale-90 ${
                favorite
                  ? 'text-rose-500 hover:bg-rose-50'
                  : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500'
              }`}
            >
              <HeartIcon
                filled={favorite}
                size={19}
              />
            </button>

            <button
              type='button'
              aria-label='정보창 닫기'
              title='닫기'
              onClick={e => {
                e.stopPropagation()
                onClose()
              }}
              className='grid h-7 w-7 cursor-pointer place-items-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700'
            >
              <CloseIcon size={15} />
            </button>
          </div>
        </div>

        <p className='mt-1.5 wrap-anywhere text-xs leading-relaxed text-slate-500'>
          {spot.detail || '주소 정보 없음'}
        </p>

        {(categories.length > 0 || spot.type === 'street') && (
          <div className='mt-3 flex flex-wrap items-center gap-1.5'>
            {categories.map(c => (
              <span
                key={c}
                className='max-w-full wrap-anywhere rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600'
              >
                {c}
              </span>
            ))}

            {spot.type === 'street' && (
              <span className='rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-600'>
                거리가게
              </span>
            )}
          </div>
        )}

        <div className='mt-3.5 border-t border-slate-100 pt-3'>
          {directionUrl ? (
            <a
              href={directionUrl}
              target='_blank'
              rel='noopener noreferrer'
              onClick={e => e.stopPropagation()}
              aria-label='카카오맵 길찾기 새 창에서 열기'
              className='flex min-h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#FEE500] px-3 py-2 text-xs font-semibold text-[#191919] transition duration-200 hover:bg-[#F0D900] active:scale-[0.98]'
            >
              <DirectionIcon size={15} />

              <span>
                카카오맵 길찾기
              </span>

              <ExternalLinkIcon size={12} />
            </a>
          ) : (
            <button
              type='button'
              disabled
              className='flex min-h-10 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-400'
            >
              <DirectionIcon size={15} />
              길찾기 정보 없음
            </button>
          )}
        </div>

        <div className='absolute -bottom-[5px] left-1/2 h-[9px] w-[9px] -translate-x-1/2 rotate-45 border-b border-r border-slate-200 bg-white' />

      </div>
    </div>
  )
}

const MapView = ({
  spots = EMPTY,
  selectedSpot = null,
  onSelect
}) => {
  const { isFavorite, toggle } = useFavoritesContext()

  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const markersRef = useRef(new Map())
  const overlayRef = useRef(null)

  const [overlayContent] = useState(() =>
    document.createElement('div')
  )

  const loader = useKakaoLoader()

  const [ready, error] = Array.isArray(loader)
    ? loader
    : [loader.ready, loader.error]

  useEffect(() => {
    if (!ready || error || !mapRef.current) return

    const { kakao } = window

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new kakao.maps.Map(
        mapRef.current,
        {
          center: new kakao.maps.LatLng(
            37.5665,
            126.9780
          ),
          level: 7
        }
      )

      overlayRef.current = new kakao.maps.CustomOverlay({
        content: overlayContent,
        clickable: true,
        xAnchor: 0.5,
        yAnchor: 1,
        zIndex: 20
      })
    }

    const map = mapInstanceRef.current

    const observer = new ResizeObserver(() => {
      map.relayout()
    })

    observer.observe(mapRef.current)

    return () => {
      observer.disconnect()
      overlayRef.current?.setMap(null)
    }
  }, [ready, error, overlayContent])

  useEffect(() => {
    const map = mapInstanceRef.current

    if (!ready || error || !map) return

    const { kakao } = window

    const entries = new Map()
    const bounds = new kakao.maps.LatLngBounds()

    overlayRef.current?.setMap(null)

    for (const spot of spots) {
      if (
        spot.lat == null ||
        spot.lng == null ||
        String(spot.lat).trim() === '' ||
        String(spot.lng).trim() === ''
      ) {
        continue
      }

      const lat = Number(spot.lat)
      const lng = Number(spot.lng)

      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        Math.abs(lat) > 90 ||
        Math.abs(lng) > 180
      ) {
        continue
      }

      const position = new kakao.maps.LatLng(
        lat,
        lng
      )

      const marker = new kakao.maps.Marker({
        position,
        map,
        title: spot.name,
        clickable: true
      })

      const favoriteBadge =
        new kakao.maps.CustomOverlay({
          position,
          content: createFavoriteBadge(),
          xAnchor: 0.5,
          yAnchor: 1,
          clickable: false,
          zIndex: 5
        })

      const listener = () => {
        onSelect?.(spot.id)
      }

      kakao.maps.event.addListener(
        marker,
        'click',
        listener
      )

      entries.set(spot.id, {
        spot,
        marker,
        favoriteBadge,
        listener
      })

      bounds.extend(position)
    }

    markersRef.current = entries

    map.relayout()

    if (entries.size === 1) {
      const first =
        entries.values().next().value

      map.setCenter(
        first.marker.getPosition()
      )

      map.setLevel(4)

    } else if (entries.size > 1) {
      map.setBounds(bounds)
    }

    return () => {
      overlayRef.current?.setMap(null)

      for (const entry of entries.values()) {
        kakao.maps.event.removeListener(
          entry.marker,
          'click',
          entry.listener
        )

        entry.marker.setMap(null)
        entry.favoriteBadge.setMap(null)
      }

      markersRef.current = new Map()
    }
  }, [ready, error, spots, onSelect])

  useEffect(() => {
    const map = mapInstanceRef.current

    if (!ready || error || !map) return

    for (const entry of markersRef.current.values()) {
      const favorite = isFavorite(entry.spot)

      entry.favoriteBadge.setMap(
        favorite ? map : null
      )
    }
  }, [ready, error, spots, isFavorite, onSelect])

  useEffect(() => {
    const map = mapInstanceRef.current
    const overlay = overlayRef.current

    if (!ready || error || !map || !overlay) return

    overlay.setMap(null)

    if (!selectedSpot) return

    const entry = markersRef.current.get(
      selectedSpot.id
    )

    if (!entry) return

    const position = entry.marker.getPosition()

    overlay.setPosition(position)

    map.panTo(position)

    overlay.setMap(map)

    return () => {
      overlay.setMap(null)
    }
  }, [ready, error, selectedSpot, spots, onSelect])

  useEffect(() => {
    const map = mapInstanceRef.current

    if (!ready || error || !map) return

    const { kakao } = window

    const closeInfo = () => {
      onSelect?.(null)
    }

    kakao.maps.event.addListener(
      map,
      'click',
      closeInfo
    )

    return () => {
      kakao.maps.event.removeListener(
        map,
        'click',
        closeInfo
      )
    }
  }, [ready, error, onSelect])

  const onClose = () => {
    overlayRef.current?.setMap(null)

    onSelect?.(null)
  }

  return (
    <div className='relative h-full min-h-[300px] w-full'>
      <div
        ref={mapRef}
        className='absolute inset-0 h-full w-full'
      />

      {!ready && (
        <div className='absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-50 p-6 text-center'>
          <div className='text-sm font-semibold text-slate-700'>
            {error
              ? '지도를 불러오지 못했어요'
              : '지도를 불러오는 중입니다'}
          </div>

          {error && (
            <p className='max-w-xs text-xs leading-relaxed text-slate-500'>
              {error.message}

              <br />

              카카오 API 키와 허용 도메인을 확인해 주세요
            </p>
          )}
        </div>
      )}

      {ready && !error && spots.length === 0 && (
        <div className='absolute left-3 top-3 z-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500 shadow-sm'>
          표시할 장소가 없습니다
        </div>
      )}

      {ready && !error && selectedSpot && createPortal(
        <SpotInfo
          spot={selectedSpot}
          favorite={isFavorite(selectedSpot)}
          onToggle={() => toggle(selectedSpot)}
          onClose={onClose}
        />,
        overlayContent
      )}
    </div>
  )
}

export default MapView