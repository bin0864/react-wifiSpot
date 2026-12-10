import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import DirectionButton from '../component/DirectionButton'
import snackData from '../assets/snacks.json'

const mapSpotIds = new Set(
  snackData.map(item => item.id)
)

const HeartIcon = ({ filled = false, size = 22 }) => (
  <svg
    xmlns='http://www.w3.org/2000/svg'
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
    <path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z' />
  </svg>
)

const SearchIcon = ({ size = 18 }) => (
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
    <circle cx='11' cy='11' r='7' />
    <path d='m16 16 4 4' />
  </svg>
)

const GridIcon = ({ size = 18 }) => (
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
    <rect x='3' y='3' width='7' height='7' rx='1.5' />
    <rect x='14' y='3' width='7' height='7' rx='1.5' />
    <rect x='3' y='14' width='7' height='7' rx='1.5' />
    <rect x='14' y='14' width='7' height='7' rx='1.5' />
  </svg>
)

const ListIcon = ({ size = 18 }) => (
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
    <rect x='3' y='4' width='18' height='6' rx='1.5' />
    <rect x='3' y='14' width='18' height='6' rx='1.5' />
  </svg>
)

const MapPinIcon = ({ size = 17 }) => (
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
    <path d='M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z' />
    <circle cx='12' cy='10' r='2.5' />
  </svg>
)

const ArrowIcon = ({ size = 14 }) => (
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

const CloseIcon = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.8'
    strokeLinecap='round'
    aria-hidden='true'
  >
    <path d='m6 6 12 12M18 6 6 18' />
  </svg>
)

const getCategories = item => {
  if (Array.isArray(item.categories)) {
    return item.categories
  }

  return item.category ? [item.category] : []
}

const FavoritesPage = () => {
  const nav = useNavigate()

  const {
    favorites,
    add,
    remove
  } = useFavoritesContext()

  const [q, setQ] = useState('')
  const [category, setCategory] = useState('전체')
  const [sortType, setSortType] = useState('recent')
  const [layout, setLayout] = useState('grid')
  const [removedSpot, setRemovedSpot] = useState(null)

  const categories = useMemo(() => {
    return [
      '전체',
      ...new Set(
        favorites.flatMap(item => getCategories(item))
      )
    ]
  }, [favorites])

  useEffect(() => {
    if (!categories.includes(category)) {
      setCategory('전체')
    }
  }, [categories, category])

  useEffect(() => {
    if (!removedSpot) return

    const timer = setTimeout(() => {
      setRemovedSpot(null)
    }, 5000)

    return () => clearTimeout(timer)
  }, [removedSpot])

  const filtered = useMemo(() => {
    const keyword = q.trim().toLowerCase()

    const result = favorites.filter(item => {
      const itemCategories = getCategories(item)

      const text = [
        item.name,
        item.branch,
        item.detail,
        item.district,
        item.category,
        ...itemCategories
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesKeyword =
        text.includes(keyword)

      const matchesCategory =
        category === '전체' ||
        itemCategories.includes(category)

      return matchesKeyword && matchesCategory
    })

    if (sortType === 'name') {
      return result.sort((a, b) =>
        (a.name ?? '').localeCompare(b.name ?? '', 'ko')
      )
    }

    if (sortType === 'oldest') {
      return result
    }

    return result.reverse()
  }, [favorites, q, category, sortType])

  const onViewMap = spot => {
    nav('/map', {
      state: {
        spotId: spot.id
      }
    })
  }

  const onRemove = spot => {
    setRemovedSpot(spot)
    remove(spot)
  }

  const onUndo = () => {
    if (!removedSpot) return

    add(removedSpot)
    setRemovedSpot(null)
  }

  const onReset = () => {
    setQ('')
    setCategory('전체')
    setSortType('recent')
  }

  const hasFilter =
    q.trim() !== '' || category !== '전체'

  return (
    <div className='mx-auto w-full max-w-5xl pb-16'>

      <header className='mb-7'>

        <div className='flex flex-wrap items-center gap-2.5'>

          <h1 className='text-2xl font-bold tracking-tight text-slate-900'>
            Favorites
          </h1>

          <span className='inline-flex min-w-7 items-center justify-center rounded-full bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600'>
            {favorites.length.toLocaleString()}
          </span>

        </div>

        <p className='mt-2 text-sm text-slate-500'>
          마음에 담아둔 나만의 간식 장소
        </p>

      </header>

      {favorites.length > 0 && (

        <div className='mb-6 space-y-4'>

          <div className='flex items-center gap-2'>

            <div className='flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/5'>

              <span className='shrink-0 text-slate-400'>
                <SearchIcon />
              </span>

              <input
                type='text'
                aria-label='즐겨찾기 검색'
                placeholder='저장한 장소를 검색하세요'
                value={q}
                onChange={e => setQ(e.target.value)}
                className='w-full min-w-0 bg-transparent text-sm text-slate-700 outline-none placeholder:text-slate-400'
              />

              {q && (
                <button
                  type='button'
                  aria-label='검색어 지우기'
                  onClick={() => setQ('')}
                  className='shrink-0 cursor-pointer rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                >
                  <CloseIcon />
                </button>
              )}

            </div>

            <button
              type='button'
              onClick={onReset}
              className='shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50'
            >
              초기화
            </button>

          </div>

          <div className='flex flex-wrap items-center gap-2'>

            {categories.map(c => (

              <button
                key={c}
                type='button'
                aria-pressed={category === c}
                onClick={() => setCategory(c)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition ${
                  category === c
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600'
                }`}
              >
                {c}
              </button>

            ))}

          </div>

          <div className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3'>

            <p className='text-sm text-slate-500'>
              {hasFilter ? '검색 결과 ' : '전체 '}

              <span className='font-semibold text-slate-800'>
                {filtered.length.toLocaleString()}
              </span>

              곳
            </p>

            <div className='flex items-center gap-2'>

              <select
                aria-label='즐겨찾기 정렬'
                value={sortType}
                onChange={e => setSortType(e.target.value)}
                className='cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-blue-400'
              >

                <option value='recent'>
                  최근 저장순
                </option>

                <option value='oldest'>
                  오래된 저장순
                </option>

                <option value='name'>
                  이름순
                </option>

              </select>

              <div className='hidden items-center gap-1 rounded-lg border border-slate-200 bg-white p-1 sm:flex'>

                <button
                  type='button'
                  aria-label='카드형 보기'
                  aria-pressed={layout === 'grid'}
                  title='카드형 보기'
                  onClick={() => setLayout('grid')}
                  className={`grid h-8 w-8 cursor-pointer place-items-center rounded-md transition ${
                    layout === 'grid'
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <GridIcon />
                </button>

                <button
                  type='button'
                  aria-label='목록형 보기'
                  aria-pressed={layout === 'list'}
                  title='목록형 보기'
                  onClick={() => setLayout('list')}
                  className={`grid h-8 w-8 cursor-pointer place-items-center rounded-md transition ${
                    layout === 'list'
                      ? 'bg-slate-100 text-slate-900'
                      : 'text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  <ListIcon />
                </button>

              </div>

            </div>

          </div>

        </div>

      )}

      {favorites.length === 0 ? (

        <div className='flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center'>

          <div className='mb-6 grid h-20 w-20 place-items-center rounded-full bg-slate-50 text-slate-300'>
            <HeartIcon size={38} />
          </div>

          <h2 className='text-base font-semibold text-slate-800'>
            아직 저장한 장소가 없어요
          </h2>

          <p className='mt-2 text-sm leading-relaxed text-slate-400'>
            마음에 드는 간식 가게를 찾아
            <br />
            나만의 리스트를 채워보세요
          </p>

          <button
            type='button'
            onClick={() => nav('/map')}
            className='mt-6 cursor-pointer rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700'
          >
            간식 찾으러 가기
          </button>

        </div>

      ) : filtered.length === 0 ? (

        <div className='flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white px-6 py-12 text-center'>

          <div className='mb-4 grid h-16 w-16 place-items-center rounded-full bg-slate-50 text-slate-300'>
            <SearchIcon size={30} />
          </div>

          <h2 className='text-sm font-semibold text-slate-700'>
            검색 결과가 없어요
          </h2>

          <p className='mt-2 text-xs text-slate-400'>
            다른 검색어나 카테고리를 선택해 보세요
          </p>

          <button
            type='button'
            onClick={onReset}
            className='mt-5 cursor-pointer rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50'
          >
            검색 초기화
          </button>

        </div>

      ) : (

        <ul
          className={`grid grid-cols-1 gap-4 ${
            layout === 'grid' ? 'sm:grid-cols-2' : ''
          }`}
        >

          {filtered.map(item => {
            const itemCategories = getCategories(item)

            const district =
              item.district ||
              item.detail?.match(/서울특별시\s+(\S+구)/)?.[1] ||
              ''

            const canViewMap =
              mapSpotIds.has(item.id)

            return (
              <li
                key={
                  item.id ??
                  `${item.name}-${item.lat}-${item.lng}`
                }
                className='flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:border-slate-300 hover:shadow-md'
              >

                <div className='mb-4 flex min-w-0 items-start justify-between gap-3'>

                  <div className='flex min-w-0 flex-wrap items-center gap-1.5 pt-1'>

                    {itemCategories.map(c => (

                      <span
                        key={c}
                        className='rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600'
                      >
                        {c}
                      </span>

                    ))}

                    {district && (
                      <span className='px-1 text-[11px] text-slate-400'>
                        {district}
                      </span>
                    )}

                    {item.type === 'street' && (
                      <span className='rounded-md bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-600'>
                        거리가게
                      </span>
                    )}

                  </div>

                  <button
                    type='button'
                    aria-label={`${item.name} 즐겨찾기 해제`}
                    aria-pressed={true}
                    title='즐겨찾기 해제'
                    onClick={() => onRemove(item)}
                    className='-mr-1 -mt-1 grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg text-rose-500 transition duration-200 hover:bg-rose-50 active:scale-90'
                  >
                    <HeartIcon
                      filled={true}
                      size={22}
                    />
                  </button>

                </div>

                <div className='min-w-0 flex-1'>

                  <h2 className='wrap-anywhere text-base font-semibold leading-relaxed tracking-tight text-slate-900'>
                    {item.name}
                    {item.branch && ` ${item.branch}`}
                  </h2>

                  <p className='mt-1.5 wrap-anywhere text-sm leading-relaxed text-slate-500'>
                    {item.detail || '주소 정보 없음'}
                  </p>

                </div>

                <div className='mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3'>

                  <button
                    type='button'
                    disabled={!canViewMap}
                    onClick={() => onViewMap(item)}
                    className='group inline-flex cursor-pointer items-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-blue-600 transition hover:text-blue-800 disabled:cursor-not-allowed disabled:text-slate-300'
                  >

                    <MapPinIcon size={16} />

                    <span>
                      지도에서 보기
                    </span>

                    <span className='transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5'>
                      <ArrowIcon />
                    </span>

                  </button>

                  <DirectionButton
                    spot={item}
                    variant='compact'
                  />

                </div>

              </li>
            )
          })}

        </ul>

      )}

      {removedSpot && (

        <div className='fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2'>

          <div
            role='status'
            className='flex items-center gap-3 rounded-xl bg-slate-900 px-4 py-3.5 text-white shadow-lg'
          >

            <p className='min-w-0 flex-1 wrap-anywhere text-xs leading-relaxed'>
              즐겨찾기에서 삭제했어요
            </p>

            <button
              type='button'
              onClick={onUndo}
              className='shrink-0 cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-blue-300 transition hover:bg-white/10'
            >
              실행 취소
            </button>

            <button
              type='button'
              aria-label='알림 닫기'
              onClick={() => setRemovedSpot(null)}
              className='shrink-0 cursor-pointer rounded-md p-1 text-slate-400 transition hover:bg-white/10 hover:text-white'
            >
              <CloseIcon />
            </button>

          </div>

        </div>

      )}

    </div>
  )
}

export default FavoritesPage