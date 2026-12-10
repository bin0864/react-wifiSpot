import React, {
  useMemo,
  useState
} from 'react'

import { useLocation } from 'react-router-dom'

import MapView from '../component/MapView'
import DirectionButton from '../component/DirectionButton'

import snackData from '../assets/snacks.json'

import { useFavoritesContext } from '../contexts/FavoritesContext'

const PAGE_SIZE = 50

const preferred = [
  '붕어빵',
  '타코야키',
  '호떡',
  '어묵',
  '꽈배기',
  '닭꼬치',
  '떡볶이',
  '핫도그'
]

const getCategories = item =>
  Array.isArray(item.categories) &&
  item.categories.length > 0
    ? item.categories
    : item.category
      ? [item.category]
      : []

const available = [
  ...new Set(
    snackData.flatMap(getCategories)
  )
]

const categories = [
  ...preferred.filter(c => available.includes(c)),
  ...available.filter(c => !preferred.includes(c))
]

const HeartIcon = ({
  filled = false,
  size = 20
}) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill={filled ? 'currentColor' : 'none'}
    stroke='currentColor'
    strokeWidth='1.7'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z' />
  </svg>
)

const SearchIcon = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.7'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
  >
    <circle cx='11' cy='11' r='7' />
    <path d='m16 16 4 4' />
  </svg>
)

const MapPage = () => {
  const location = useLocation()

  const initialIndex = snackData.findIndex(
    item => item.id === location.state?.spotId
  )

  const [q, setQ] = useState('')

  const [category, setCategory] = useState('전체')

  const [page, setPage] = useState(() =>
    initialIndex >= 0
      ? Math.floor(initialIndex / PAGE_SIZE) + 1
      : 1
  )

  const [selectedId, setSelectedId] = useState(() =>
    initialIndex >= 0
      ? snackData[initialIndex].id
      : null
  )

  const {
    favorites,
    toggle,
    isFavorite
  } = useFavoritesContext()

  const filtered = useMemo(() => {
    const keyword = q.trim().toLowerCase()

    return snackData.filter(item => {
      const text = [
        item.name,
        item.branch,
        item.detail,
        item.category,
        item.district,
        item.reportedItems,
        ...getCategories(item)
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesCategory =
        category === '전체' ||
        getCategories(item).includes(category)

      const matchesKeyword =
        text.includes(keyword)

      return matchesCategory && matchesKeyword
    })
  }, [q, category])

  const pageCount = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  )

  const visible = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    const end = page * PAGE_SIZE

    return filtered.slice(start, end)
  }, [filtered, page])

  const selected =
    visible.find(item => item.id === selectedId) ??
    null

  const resetSelection = () => {
    setPage(1)
    setSelectedId(null)
  }

  const onChangeSearch = e => {
    setQ(e.target.value)
    resetSelection()
  }

  const onChangeCategory = e => {
    setCategory(e.target.value)
    resetSelection()
  }

  const onReset = () => {
    setQ('')
    setCategory('전체')
    resetSelection()
  }

  const onPrevPage = () => {
    setPage(p => Math.max(1, p - 1))
    setSelectedId(null)
  }

  const onNextPage = () => {
    setPage(p => Math.min(pageCount, p + 1))
    setSelectedId(null)
  }

  return (
    <div className='snack-map-page'>

      <section className='snack-panel'>

        <div className='snack-panel-header border-b border-brand-border'>

          <p className='snack-eyebrow'>
            EXPLORE THE MAP
          </p>

          <h2 className='snack-panel-title'>
            Map
          </h2>

          <p className='snack-panel-description'>
            마커나 목록을 누르면 위치를 보여줘요
          </p>

        </div>

        <div className='snack-map-container'>

          <MapView
            spots={visible}
            selectedSpot={selected}
            selectedCategory={category}
            onSelect={setSelectedId}
          />

        </div>

      </section>

      <aside className='snack-panel snack-list-panel'>

        <div className='snack-panel-header'>

          <p className='snack-eyebrow'>
            FIND YOUR SNACK
          </p>

          <div className='flex items-center justify-between gap-2'>

            <h1 className='snack-panel-title'>
              오늘의 간식 지도
            </h1>

            <span className='snack-favorite-count'>

              <HeartIcon
                filled={false}
                size={14}
              />

              {favorites.length}

            </span>

          </div>

          <p className='snack-panel-description'>

            전체 {snackData.length.toLocaleString()}곳 중

            {' '}

            <span className='font-semibold text-brand-primary'>
              {filtered.length.toLocaleString()}곳
            </span>

            {' '}검색

          </p>

        </div>

        <div className='snack-filter'>

          <div className='flex gap-2'>

            <div className='snack-search'>

              <span className='shrink-0'>
                <SearchIcon size={15} />
              </span>

              <input
                type='text'
                aria-label='간식 검색'
                placeholder='간식, 장소, 지역 검색'
                value={q}
                onChange={onChangeSearch}
              />

            </div>

            <button
              type='button'
              onClick={onReset}
              className='snack-reset-button'
            >
              초기화
            </button>

          </div>

          <select
            aria-label='간식 종류'
            value={category}
            onChange={onChangeCategory}
            className='snack-category-select'
          >

            <option value='전체'>
              전체 간식
            </option>

            {categories.map(c => (

              <option
                key={c}
                value={c}
              >
                {c}
              </option>

            ))}

          </select>

        </div>

        <ul className='snack-list'>

          {visible.length === 0 ? (

            <li className='snack-empty'>
              검색 결과가 없습니다
            </li>

          ) : (

            visible.map(item => {
              const favorite = isFavorite(item)

              const active =
                selectedId === item.id

              return (
                <li
                  key={item.id}
                  className={`snack-list-item ${
                    active
                      ? 'is-selected'
                      : ''
                  }`}
                >

                  <div className='flex min-w-0 items-start justify-between gap-2'>

                    <button
                      type='button'
                      aria-pressed={active}
                      onClick={() =>
                        setSelectedId(item.id)
                      }
                      className='min-w-0 flex-1 self-stretch text-left'
                    >

                      <div className='snack-item-name'>

                        {item.name}

                        {item.branch &&
                          ` ${item.branch}`}

                      </div>

                      <div className='snack-item-address'>

                        {
                          item.detail ||
                          '주소 정보 없음'
                        }

                      </div>

                    </button>

                    <button
                      type='button'
                      aria-pressed={favorite}
                      aria-label={
                        favorite
                          ? `${item.name} 즐겨찾기 해제`
                          : `${item.name} 즐겨찾기 추가`
                      }
                      title={
                        favorite
                          ? '즐겨찾기 해제'
                          : '즐겨찾기 추가'
                      }
                      onClick={() => toggle(item)}
                      className={`snack-heart-button ${
                        favorite
                          ? 'is-favorite'
                          : ''
                      }`}
                    >

                      <HeartIcon
                        filled={favorite}
                        size={19}
                      />

                    </button>

                  </div>

                  <div className='flex flex-wrap items-center justify-between gap-2'>

                    <div className='flex min-w-0 flex-1 flex-wrap items-center gap-1.5'>

                      {getCategories(item).map(c => (

                        <span
                          key={c}
                          className='snack-category-tag'
                        >
                          {c}
                        </span>

                      ))}

                      {item.type === 'street' && (

                        <span className='snack-street-tag'>
                          거리가게
                        </span>

                      )}

                    </div>

                    <DirectionButton
                      spot={item}
                      variant='compact'
                    />

                  </div>

                </li>
              )
            })

          )}

        </ul>

        <div className='snack-pagination'>

          <button
            type='button'
            disabled={page <= 1}
            onClick={onPrevPage}
          >
            이전
          </button>

          <span className='text-center'>

            {page} / {pageCount}

            {' · '}

            {visible.length}곳 표시

          </span>

          <button
            type='button'
            disabled={page >= pageCount}
            onClick={onNextPage}
          >
            다음
          </button>

        </div>

      </aside>

    </div>
  )
}

export default MapPage