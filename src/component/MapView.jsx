import React, {
  useEffect,
  useRef,
  useState
} from 'react'

import { createPortal } from 'react-dom'

import useKakaoLoader from '../hooks/useKakaoLoader'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import { getSnackImage } from '../utils/getSnackImage'
import DirectionButton from './DirectionButton'

import '../styles/SnackMarker.css'

const EMPTY = []

const HEART_PATH =
  'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z'

const HeartIcon = ({
  filled = false,
  size = 20
}) => (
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

const getMarkerMode = (
  level,
  selected = false
) => {
  if (selected) {
    return level <= 3 ? 'large' : 'normal'
  }

  if (level >= 10) {
    return 'dot'
  }

  if (level >= 7) {
    return 'compact'
  }

  if (level <= 3) {
    return 'large'
  }

  return 'normal'
}

const createSnackMarker = (
  spot,
  onClick,
  selectedCategory
) => {
  const wrapper = document.createElement('div')

  wrapper.className = 'snack-marker-anchor'

  const marker = document.createElement('button')

  marker.type = 'button'
  marker.className = 'snack-marker'

  marker.dataset.favorite = 'false'
  marker.dataset.selected = 'false'
  marker.dataset.mode = 'normal'

  const name = [spot.name, spot.branch]
    .filter(Boolean)
    .join(' ') || '간식 장소'

  marker.title = name

  marker.setAttribute(
    'aria-label',
    `${name} 위치 보기`
  )

  marker.setAttribute(
    'aria-pressed',
    'false'
  )

  marker.innerHTML = `
    <span class="snack-marker__center">
      <span class="snack-marker__placeholder"></span>
    </span>

    <span
      class="snack-marker__heart"
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24">
        <path d="${HEART_PATH}" />
      </svg>
    </span>
  `

  const center = marker.querySelector(
    '.snack-marker__center'
  )

  const placeholder = marker.querySelector(
    '.snack-marker__placeholder'
  )

  const imageUrl = getSnackImage(
    spot,
    selectedCategory
  )

  if (imageUrl) {
    const image = document.createElement('img')

    image.className = 'snack-marker__image'
    image.alt = ''
    image.draggable = false
    image.hidden = true

    image.onload = () => {
      image.hidden = false
      placeholder.hidden = true
    }

    image.onerror = () => {
      image.remove()
      placeholder.hidden = false
    }

    center.appendChild(image)

    image.src = imageUrl
  }

  const listener = e => {
    e.stopPropagation()

    window.kakao.maps.event.preventMap()

    onClick?.(spot.id)
  }

  marker.addEventListener(
    'click',
    listener
  )

  wrapper.appendChild(marker)

  return {
    wrapper,
    element: marker,
    listener
  }
}

const SpotInfo = ({
  spot,
  favorite,
  onToggle,
  onClose,
  mapLevel
}) => {
  const categories = Array.isArray(
    spot.categories
  )
    ? spot.categories
    : spot.category
      ? [spot.category]
      : []

  return (
    <div
      className={`w-[260px] max-w-[calc(100vw-48px)] whitespace-normal ${
        mapLevel <= 3
          ? 'pb-[86px]'
          : 'pb-[72px]'
      }`}
    >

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

        {(categories.length > 0 ||
          spot.type === 'street') && (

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

          <DirectionButton
            spot={spot}
            variant='full'
          />

        </div>

        <div className='absolute -bottom-[5px] left-1/2 h-[9px] w-[9px] -translate-x-1/2 rotate-45 border-b border-r border-slate-200 bg-white' />

      </div>

    </div>
  )
}

const MapView = ({
  spots = EMPTY,
  selectedSpot = null,
  selectedCategory = '전체',
  onSelect
}) => {
  const {
    isFavorite,
    toggle
  } = useFavoritesContext()

  const mapRef = useRef(null)

  const mapInstanceRef = useRef(null)

  const markersRef = useRef(new Map())

  const overlayRef = useRef(null)

  const [mapLevel, setMapLevel] =
    useState(7)

  const [overlayContent] = useState(() =>
    document.createElement('div')
  )

  const loader = useKakaoLoader()

  const [ready, error] = Array.isArray(loader)
    ? loader
    : [loader.ready, loader.error]

  useEffect(() => {
    if (
      !ready ||
      error ||
      !mapRef.current
    ) return

    const { kakao } = window

    if (!mapInstanceRef.current) {

      mapInstanceRef.current =
        new kakao.maps.Map(
          mapRef.current,
          {
            center: new kakao.maps.LatLng(
              37.5665,
              126.9780
            ),
            level: 7
          }
        )

      overlayRef.current =
        new kakao.maps.CustomOverlay({
          content: overlayContent,
          clickable: true,
          xAnchor: 0.5,
          yAnchor: 1,
          zIndex: 100
        })
    }

    const map = mapInstanceRef.current

    const observer = new ResizeObserver(() => {
      map.relayout()
    })

    observer.observe(mapRef.current)

    const handleZoom = () => {
      setMapLevel(map.getLevel())
    }

    kakao.maps.event.addListener(
      map,
      'zoom_changed',
      handleZoom
    )

    handleZoom()

    return () => {
      observer.disconnect()

      kakao.maps.event.removeListener(
        map,
        'zoom_changed',
        handleZoom
      )

      overlayRef.current?.setMap(null)
    }

  }, [
    ready,
    error,
    overlayContent
  ])

  useEffect(() => {
    const map = mapInstanceRef.current

    if (!ready || error || !map) return

    const { kakao } = window

    const entries = new Map()

    const bounds =
      new kakao.maps.LatLngBounds()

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

      const position =
        new kakao.maps.LatLng(
          lat,
          lng
        )

      const {
        wrapper,
        element,
        listener
      } = createSnackMarker(
        spot,
        onSelect,
        selectedCategory
      )

      const marker =
        new kakao.maps.CustomOverlay({
          map,
          position,
          content: wrapper,
          clickable: true,
          xAnchor: 0.5,
          yAnchor: 1,
          zIndex: 5
        })

      entries.set(spot.id, {
        spot,
        marker,
        position,
        element,
        listener
      })

      bounds.extend(position)
    }

    markersRef.current = entries

    map.relayout()

    if (entries.size === 1) {

      const first =
        entries.values().next().value

      map.setCenter(first.position)

      map.setLevel(4)

    } else if (entries.size > 1) {

      map.setBounds(bounds)

    }

    setMapLevel(map.getLevel())

    return () => {
      overlayRef.current?.setMap(null)

      for (const entry of entries.values()) {

        entry.element.removeEventListener(
          'click',
          entry.listener
        )

        entry.marker.setMap(null)
      }

      markersRef.current = new Map()
    }

  }, [
    ready,
    error,
    spots,
    selectedCategory,
    onSelect
  ])

  useEffect(() => {
    if (!ready || error) return

    const level =
      mapInstanceRef.current?.getLevel() ??
      mapLevel

    for (const entry of markersRef.current.values()) {

      const favorite =
        isFavorite(entry.spot)

      const selected =
        selectedSpot?.id === entry.spot.id

      entry.element.dataset.favorite =
        String(favorite)

      entry.element.dataset.selected =
        String(selected)

      entry.element.dataset.mode =
        getMarkerMode(level, selected)

      entry.element.setAttribute(
        'aria-pressed',
        String(selected)
      )

      entry.marker.setZIndex(
        selected
          ? 50
          : favorite
            ? 10
            : 5
      )
    }

  }, [
    ready,
    error,
    spots,
    isFavorite,
    selectedSpot,
    selectedCategory,
    mapLevel,
    onSelect
  ])

  useEffect(() => {
    const map = mapInstanceRef.current

    const overlay = overlayRef.current

    if (
      !ready ||
      error ||
      !map ||
      !overlay
    ) return

    overlay.setMap(null)

    if (!selectedSpot) return

    const entry = markersRef.current.get(
      selectedSpot.id
    )

    if (!entry) return

    overlay.setPosition(entry.position)

    map.panTo(entry.position)

    overlay.setMap(map)

    return () => {
      overlay.setMap(null)
    }

  }, [
    ready,
    error,
    selectedSpot,
    selectedCategory,
    spots,
    onSelect
  ])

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

  }, [
    ready,
    error,
    onSelect
  ])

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

      {(!ready || error) && (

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

      {ready &&
        !error &&
        selectedSpot &&
        createPortal(

          <SpotInfo
            spot={selectedSpot}
            favorite={isFavorite(selectedSpot)}
            onToggle={() => toggle(selectedSpot)}
            onClose={onClose}
            mapLevel={mapLevel}
          />,

          overlayContent

        )}

    </div>
  )
}

export default MapView