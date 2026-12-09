import React from 'react'
import { Link } from 'react-router-dom'
import snackData from '../assets/snacks.json'

const Icon = ({ name, size = 24 }) => {

  const paths = {
    search: (
      <>
        <circle cx='11' cy='11' r='7' />
        <path d='m16 16 4 4' />
      </>
    ),

    map: (
      <>
        <path d='M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z' />
        <circle cx='12' cy='10' r='2.5' />
      </>
    ),

    heart: (
      <path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78Z' />
    ),

    arrow: (
      <>
        <path d='M5 12h14' />
        <path d='m12 5 7 7-7 7' />
      </>
    ),

    database: (
      <>
        <ellipse cx='12' cy='5' rx='8' ry='3' />
        <path d='M4 5v14c0 4 16 4 16 0V5' />
        <path d='M4 12c0 4 16 4 16 0' />
      </>
    ),

    info: (
      <>
        <circle cx='12' cy='12' r='9' />
        <path d='M12 11v5' />
        <path d='M12 8h.01' />
      </>
    )
  }

  return (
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
      {paths[name]}
    </svg>
  )
}

const features = [
  {
    id: '01',
    icon: 'search',
    title: '발견하기',
    subtitle: 'Find your snack',
    description:
      '간식 종류, 가게 이름, 주소를 검색해 원하는 간식 장소를 찾아보세요.'
  },
  {
    id: '02',
    icon: 'map',
    title: '찾아가기',
    subtitle: 'Explore the map',
    description:
      '지도와 목록을 통해 간식 가게의 위치를 한눈에 확인할 수 있어요.'
  },
  {
    id: '03',
    icon: 'heart',
    title: '저장하기',
    subtitle: 'Save your favorites',
    description:
      '마음에 드는 장소를 저장하고 나만의 간식 컬렉션을 만들어 보세요.'
  }
]

const categories = [
  ...new Set(
    snackData.flatMap(item =>
      Array.isArray(item.categories)
        ? item.categories
        : item.category
          ? [item.category]
          : []
    )
  )
].filter(Boolean)

const districts = [
  ...new Set(
    snackData.map(item => item.district)
  )
].filter(Boolean)

const sources = [
  ...new Set(
    snackData.map(item => item.source)
  )
].filter(Boolean)

const updatedDates = [
  ...new Set(
    snackData.map(item => item.updatedAt)
  )
].filter(Boolean).sort()

const stats = [
  {
    label: '간식 장소',
    value: snackData.length.toLocaleString(),
    unit: '곳'
  },
  {
    label: '간식 종류',
    value: categories.length,
    unit: '종'
  },
  {
    label: '등록 지역',
    value: districts.length,
    unit: '개 구'
  }
]

const AboutPage = () => {

  return (

    <div className='mx-auto w-full max-w-5xl space-y-10 pb-16 sm:space-y-12'>

      <section className='overflow-hidden rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-10 sm:py-14'>

        <div className='max-w-2xl'>

          <p className='text-xs font-semibold tracking-widest text-blue-600'>
            ABOUT SNACK SPOT
          </p>

          <h1 className='mt-5 text-3xl font-bold leading-snug tracking-tight text-slate-900 sm:text-4xl sm:leading-snug'>
            일상 속 작은 간식을
            <br className='hidden sm:block' />
            <span className='text-blue-600'>
              {' '}발견하는 즐거움
            </span>
          </h1>

          <p className='mt-5 text-sm leading-7 text-slate-500 sm:text-base'>
            붕어빵부터 타코야키, 호떡까지
            <br />
            익숙한 거리에서 새로운 간식을 발견하고
            <br className='hidden sm:block' />
            마음에 드는 장소를 나만의 지도에 담아보세요
          </p>

          <Link
            to='/map'
            className='mt-7 inline-flex items-center gap-3 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700'
          >
            간식 찾으러 가기

            <Icon
              name='arrow'
              size={17}
            />
          </Link>

        </div>

        <div className='mt-10 grid grid-cols-3 gap-3 border-t border-slate-100 pt-7 sm:mt-12 sm:gap-6 sm:pt-8'>

          {stats.map(item => (

            <div
              key={item.label}
              className='min-w-0'
            >

              <p className='text-xs text-slate-500 sm:text-sm'>
                {item.label}
              </p>

              <div className='mt-2 flex flex-wrap items-baseline gap-1'>

                <span className='text-xl font-bold tracking-tight text-slate-900 sm:text-3xl'>
                  {item.value}
                </span>

                <span className='text-xs text-slate-400 sm:text-sm'>
                  {item.unit}
                </span>

              </div>

            </div>

          ))}

        </div>

      </section>


      <section>

        <div className='mb-5'>

          <h2 className='text-xl font-bold tracking-tight text-slate-900'>
            How to use
          </h2>

          <p className='mt-1.5 text-sm text-slate-500'>
            간단한 세 가지 방법으로 즐겨보세요
          </p>

        </div>

        <div className='grid grid-cols-1 gap-4 sm:grid-cols-3'>

          {features.map(item => (

            <article
              key={item.id}
              className='flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:border-blue-200 hover:shadow-md'
            >

              <div className='flex items-start justify-between gap-3'>

                <div className='grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600'>

                  <Icon
                    name={item.icon}
                    size={23}
                  />

                </div>

                <span className='text-xs font-medium text-slate-400'>
                  {item.id}
                </span>

              </div>

              <div className='mt-6'>

                <p className='text-[11px] font-medium text-slate-400'>
                  {item.subtitle}
                </p>

                <h3 className='mt-1.5 text-lg font-semibold text-slate-900'>
                  {item.title}
                </h3>

                <p className='mt-3 wrap-anywhere text-sm leading-6 text-slate-500'>
                  {item.description}
                </p>

              </div>

            </article>

          ))}

        </div>

      </section>
    </div>

  )
}

export default AboutPage