import React from 'react'
import { useNavigate } from 'react-router-dom'
import { useFavoritesContext } from '../contexts/FavoritesContext'
import snackData from '../assets/snacks.json'


// 현재 지도에서 사용 중인 장소 ID
const mapSpotIds = new Set(
  snackData.map(item => item.id)
)


// =========================
// 하트 아이콘
// =========================

const HeartIcon = ({ filled = false, size = 22 }) => {
  return (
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
}


const FavoritesPage = () => {

  const nav = useNavigate()


  // =========================
  // 즐겨찾기 Context
  // =========================

  const {
    favorites,
    remove
  } = useFavoritesContext()


  // =========================
  // 지도에서 장소 보기
  // =========================

  const onViewMap = (spot) => {

    nav('/map', {
      state: {
        spotId: spot.id
      }
    })

  }


  return (

    <div className='mx-auto w-full max-w-3xl'>


      {/* =========================
          페이지 제목
      ========================= */}

      <div className='mb-5'>

        <h1 className='text-xl font-bold text-slate-900'>
          Favorites
        </h1>

        <p className='mt-1 text-sm text-slate-500'>
          즐겨찾기한 간식 가게를 모아보세요
        </p>

      </div>


      {/* =========================
          즐겨찾기 개수
      ========================= */}

      <div className='mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-sm'>

        <div>

          <p className='text-xs text-slate-500'>
            저장된 장소
          </p>

          <div className='mt-1 text-xl font-bold text-slate-900'>

            {favorites.length.toLocaleString()}

            <span className='ml-1 text-sm font-normal text-slate-500'>
              곳
            </span>

          </div>

        </div>


        {/* 하트 아이콘 */}

        <div className='grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-500'>

          <HeartIcon
            filled={true}
            size={24}
          />

        </div>

      </div>


      {/* =========================
          즐겨찾기 목록
      ========================= */}

      {favorites.length === 0 ? (


        /* 즐겨찾기가 없는 경우 */

        <div className='flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center'>


          {/* 빈 하트 아이콘 */}

          <div className='mb-4 grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-slate-300'>

            <HeartIcon
              filled={false}
              size={32}
            />

          </div>


          <h2 className='text-base font-semibold text-slate-700'>
            아직 저장한 장소가 없어요
          </h2>

          <p className='mt-2 text-sm leading-relaxed text-slate-400'>
            지도에서 마음에 드는 간식 가게를
            <br />
            즐겨찾기에 추가해 보세요
          </p>


          <button
            type='button'
            onClick={() => nav('/map')}
            className='mt-5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700'
          >
            간식 찾으러 가기
          </button>

        </div>

      ) : (


        /* 즐겨찾기가 있는 경우 */

        <ul className='space-y-3'>

          {favorites.map(item => (

            <li
              key={
                item.id ??
                `${item.name}-${item.lat}-${item.lng}`
              }
              className='min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300'
            >


              <div className='flex min-w-0 items-start justify-between gap-3'>


                {/* 가게 정보 */}

                <div className='min-w-0 flex-1'>


                  {/* 가게 이름 */}

                  <h2 className='wrap-anywhere text-base font-semibold text-slate-900'>

                    {item.name}

                    {item.branch && ` ${item.branch}`}

                  </h2>


                  {/* 가게 주소 */}

                  <p className='mt-1 wrap-anywhere text-sm leading-relaxed text-slate-500'>

                    {item.detail}

                  </p>


                  {/* 간식 카테고리 */}

                  <div className='mt-3 flex flex-wrap items-center gap-1.5 text-[11px]'>

                    {(
                      item.categories ??
                      (item.category ? [item.category] : [])
                    ).map(c => (

                      <span
                        key={c}
                        className='rounded-md bg-slate-100 px-2 py-1 text-slate-600'
                      >
                        {c}
                      </span>

                    ))}


                    {/* 판매 장소 유형 */}

                    <span className='rounded-md bg-slate-100 px-2 py-1 text-slate-600'>

                      {item.type === 'street'
                        ? '거리가게'
                        : '상가정보'}

                    </span>

                  </div>

                </div>


                {/* =========================
                    즐겨찾기 해제 하트 버튼
                ========================= */}

                <button
                  type='button'
                  aria-label={`${item.name} 즐겨찾기 해제`}
                  title='즐겨찾기 해제'
                  onClick={() => remove(item)}
                  className='grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-xl text-rose-500 transition duration-200 hover:bg-rose-50 active:scale-90'
                >

                  <HeartIcon
                    filled={true}
                    size={23}
                  />

                </button>

              </div>


              {/* =========================
                  하단 버튼
              ========================= */}

              <div className='mt-4 flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-3'>


                {/* 즐겨찾기 삭제 */}

                <button
                  type='button'
                  onClick={() => remove(item)}
                  className='rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-500'
                >
                  삭제
                </button>


                {/* 지도에서 보기 */}

                <button
                  type='button'
                  disabled={!mapSpotIds.has(item.id)}
                  onClick={() => onViewMap(item)}
                  className='rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40'
                >
                  지도에서 보기
                </button>

              </div>

            </li>

          ))}

        </ul>

      )}

    </div>

  )

}

export default FavoritesPage