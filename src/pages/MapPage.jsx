import React, { useMemo, useState } from 'react'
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

const available = [
  ...new Set(
    snackData.flatMap(item => item.categories ?? [])
  )
]

const categories = [
  ...preferred.filter(c => available.includes(c)),
  ...available.filter(c => !preferred.includes(c))
]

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
        ...(item.categories ?? [])
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()

      const matchesCategory =
        category === '전체' ||
        (item.categories ?? []).includes(category)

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
    visible.find(item => item.id === selectedId) ?? null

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
    <div className='grid gap-4 lg:h-[calc(100vh-2rem)] lg:grid-cols-[360px_minmax(0,1fr)]'>

      <section className='flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm'>

        <div className='border-b border-slate-100 px-5 py-3'>
          <h1 className='text-base font-bold'>
            Map
          </h1>

          <p className='text-xs text-slate-500'>
            마커나 목록을 누르면 위치를 보여줘요
          </p>
        </div>

        <div className='relative h-[45vh] min-h-[300px] bg-slate-50 lg:h-auto lg:flex-1'>
          <MapView
            spots={visible}
            selectedSpot={selected}
            selectedCategory={category}
            onSelect={setSelectedId}
          />
        </div>

      </section>

      <aside className='flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:order-first'>

        <div className='px-5 pt-4'>

          <div className='flex items-center justify-between gap-2'>
            <h2 className='text-base font-bold'>
              Snack Spot
            </h2>

            <span className='flex shrink-0 items-center gap-1 text-xs font-semibold text-rose-500'>
              <HeartIcon filled={true} size={15} />
              {favorites.length}
            </span>
          </div>

          <p className='mt-1 text-xs text-slate-500'>
            전체 {snackData.length.toLocaleString()}건 중

            <b className='text-blue-600'>
              {' '}{filtered.length.toLocaleString()}건
            </b>

            {' '}검색
          </p>

        </div>

        <div className='space-y-2 border-b border-slate-100 px-5 py-3'>

          <div className='flex gap-2'>

            <input
              type='text'
              aria-label='간식 검색'
              placeholder='간식, 장소, 지역을 검색하세요'
              className='min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10'
              value={q}
              onChange={onChangeSearch}
            />

            <button
              type='button'
              onClick={onReset}
              className='shrink-0 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700'
            >
              초기화
            </button>

          </div>

          <select
            aria-label='간식 종류'
            value={category}
            onChange={onChangeCategory}
            className='w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm'
          >
            <option value='전체'>
              전체 간식
            </option>

            {categories.map(c => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

        </div>

        <ul className='max-h-[60vh] min-h-0 flex-1 space-y-2 overflow-auto p-3 lg:max-h-none'>

          {visible.length === 0 ? (

            <li className='py-12 text-center text-sm text-slate-400'>
              검색 결과가 없습니다
            </li>

          ) : (

            visible.map(item => {
              const favorite = isFavorite(item)
              const active = selectedId === item.id

              return (
                <li
                  key={item.id}
                  className={`relative flex min-w-0 flex-col gap-2 rounded-xl border p-3 transition ${
                    active
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >

                  <div className='flex min-w-0 items-start justify-between gap-2'>

                    <button
                      type='button'
                      aria-pressed={active}
                      onClick={() => setSelectedId(item.id)}
                      className='min-w-0 flex-1 cursor-pointer self-stretch text-left'
                    >

                      <div className='wrap-anywhere text-sm font-semibold'>
                        {item.name}
                        {item.branch && ` ${item.branch}`}
                      </div>

                      <div className='mt-1 wrap-anywhere text-xs leading-relaxed text-slate-500'>
                        {item.detail || '주소 정보 없음'}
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
                      className={`grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-lg transition duration-200 active:scale-90 ${
                        favorite
                          ? 'text-rose-500 hover:bg-rose-50'
                          : 'text-slate-400 hover:bg-slate-100 hover:text-rose-500'
                      }`}
                    >
                      <HeartIcon
                        filled={favorite}
                        size={22}
                      />
                    </button>

                  </div>

                  <div className='flex flex-wrap items-center justify-between gap-2'>

                    <div
                      onClick={() => setSelectedId(item.id)}
                      className='flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-1.5 text-[11px]'
                    >

                      {(item.categories ?? []).map(c => (
                        <span
                          key={c}
                          className='rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600'
                        >
                          {c}
                        </span>
                      ))}

                      <span className='rounded-md bg-slate-100 px-1.5 py-0.5 text-slate-600'>
                        {item.type === 'street'
                          ? '거리가게'
                          : '상가정보'}
                      </span>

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

        <div className='flex items-center justify-between gap-2 border-t border-slate-100 p-3 text-xs'>

          <button
            type='button'
            disabled={page <= 1}
            onClick={onPrevPage}
            className='shrink-0 rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-40'
          >
            이전
          </button>

          <span className='text-center text-slate-500'>
            {page} / {pageCount}
            {' · '}
            {visible.length}곳 표시
          </span>

          <button
            type='button'
            disabled={page >= pageCount}
            onClick={onNextPage}
            className='shrink-0 rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50 disabled:opacity-40'
          >
            다음
          </button>

        </div>

      </aside>

    </div>
  )
}

export default MapPage