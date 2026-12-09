import React, { useEffect, useRef } from 'react'
import useKakaoLoader from '../hooks/useKakaoLoader'

const EMPTY = []

const MapView = ({
  spots = EMPTY,
  selectedSpot = null,
  onSelect
}) => {

  // 지도 DOM 요소
  const mapRef = useRef(null)

  // 카카오 지도 객체
  const mapInstanceRef = useRef(null)

  // 커스텀 정보창
  const overlayRef = useRef(null)

  // 생성한 마커 저장
  const markersRef = useRef(new Map())

  // 카카오 SDK 로딩 상태
  const [ready, error] = useKakaoLoader()


  // =========================
  // 1. 카카오 지도 생성
  // =========================

  useEffect(() => {

    if (!ready || error || !mapRef.current) return

    const { kakao } = window

    if (!mapInstanceRef.current) {

      const options = {

        center: new kakao.maps.LatLng(
          37.5665,
          126.9780
        ),

        level: 5

      }

      const map = new kakao.maps.Map(
        mapRef.current,
        options
      )

      mapInstanceRef.current = map


      // 커스텀 오버레이 생성
      overlayRef.current = new kakao.maps.CustomOverlay({

        clickable: true,
        xAnchor: 0.5,
        yAnchor: 1,
        zIndex: 10

      })

    }


    // 화면 크기에 맞게 지도 크기 변경
    const map = mapInstanceRef.current

    const observer = new ResizeObserver(() => {
      map.relayout()
    })

    observer.observe(mapRef.current)

    return () => {

      observer.disconnect()

      overlayRef.current?.setMap(null)

    }

  }, [ready, error])


  // =========================
  // 2. 간식 위치 마커 생성
  // =========================

  useEffect(() => {

    const map = mapInstanceRef.current

    if (!ready || !map || error) return

    const { kakao } = window


    // 모든 마커를 포함하는 지도 영역
    const bounds = new kakao.maps.LatLngBounds()

    // 생성된 마커 저장
    const entries = new Map()


    // 기존 정보창 제거
    overlayRef.current?.setMap(null)


    // 검색된 간식 데이터 반복
    for (const spot of spots) {

      // 위도와 경도 확인
      if (
        !Number.isFinite(spot.lat) ||
        !Number.isFinite(spot.lng)
      ) {
        continue
      }


      // 위치 좌표 설정
      const position = new kakao.maps.LatLng(
        spot.lat,
        spot.lng
      )


      // 카카오 지도 마커 생성
      const marker = new kakao.maps.Marker({

        map: map,
        position: position,
        title: spot.name

      })


      // 마커 클릭 이벤트
      const listener = () => {

        onSelect?.(spot.id)

      }

      kakao.maps.event.addListener(
        marker,
        'click',
        listener
      )


      // 마커 저장
      entries.set(spot.id, {
        marker,
        listener
      })


      // 지도 영역에 위치 추가
      bounds.extend(position)

    }


    markersRef.current = entries

    map.relayout()


    // 마커가 하나일 경우
    if (entries.size === 1) {

      const firstMarker =
        entries.values().next().value.marker

      map.setCenter(
        firstMarker.getPosition()
      )

      map.setLevel(4)

    }


    // 마커가 여러 개일 경우
    else if (entries.size > 1) {

      map.setBounds(bounds)

    }


    // 검색 결과 변경 시 기존 마커 제거
    return () => {

      overlayRef.current?.setMap(null)

      for (const { marker, listener } of entries.values()) {

        kakao.maps.event.removeListener(
          marker,
          'click',
          listener
        )

        marker.setMap(null)

      }

      markersRef.current = new Map()

    }

  }, [ready, error, spots, onSelect])


  // =========================
  // 3. 선택한 장소 정보창 표시
  // =========================

  useEffect(() => {

    const map = mapInstanceRef.current
    const overlay = overlayRef.current

    if (!ready || !map || !overlay || error) return


    // 기존 정보창 제거
    overlay.setMap(null)

    if (!selectedSpot) return


    // 선택한 장소의 마커 찾기
    const entry = markersRef.current.get(
      selectedSpot.id
    )

    if (!entry) return


    // =========================
    // 정보창 바깥 영역
    // =========================

    const wrapper = document.createElement('div')

    wrapper.style.cssText = `
      position: relative;
      width: 220px;
      max-width: calc(100vw - 48px);
      padding-bottom: 38px;
      box-sizing: border-box;
    `


    // =========================
    // 정보창 네모 상자
    // =========================

    const content = document.createElement('div')

    content.style.cssText = `
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 6px;

      width: 100%;
      height: auto;
      min-width: 0;

      padding: 12px 14px;
      box-sizing: border-box;

      background-color: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;

      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.10);

      color: #0f172a;
      font-size: 12px;
      line-height: 1.6;

      white-space: normal;
      word-break: keep-all;
      overflow-wrap: anywhere;
    `


    // =========================
    // 가게 이름
    // =========================

    const name = document.createElement('strong')

    name.textContent = selectedSpot.name

    name.style.cssText = `
      display: block;
      width: 100%;
      min-width: 0;

      font-size: 13px;
      font-weight: 700;
      line-height: 1.5;
      color: #0f172a;

      white-space: normal;
      word-break: keep-all;
      overflow-wrap: anywhere;
    `


    // =========================
    // 가게 주소
    // =========================

    const address = document.createElement('div')

    address.textContent = selectedSpot.detail || ''

    address.style.cssText = `
      display: block;
      width: 100%;
      min-width: 0;

      font-size: 12px;
      line-height: 1.6;
      color: #64748b;

      white-space: normal;
      word-break: keep-all;
      overflow-wrap: anywhere;
    `


    // =========================
    // 간식 종류
    // =========================

    const category = document.createElement('div')

    category.textContent =
      selectedSpot.categories?.join(' · ') ||
      selectedSpot.category ||
      ''

    category.style.cssText = `
      display: block;
      width: 100%;
      min-width: 0;

      font-size: 11px;
      line-height: 1.5;
      color: #475569;

      white-space: normal;
      word-break: keep-all;
      overflow-wrap: anywhere;
    `


    // =========================
    // 정보창 하단 화살표
    // =========================

    const arrow = document.createElement('div')

    arrow.style.cssText = `
      position: absolute;

      left: 50%;
      bottom: -5px;

      width: 9px;
      height: 9px;

      background-color: #ffffff;

      border-right: 1px solid #cbd5e1;
      border-bottom: 1px solid #cbd5e1;

      transform: translateX(-50%) rotate(45deg);

      box-sizing: border-box;
    `


    // =========================
    // 정보창 내용 추가
    // =========================

    content.append(
      name,
      address,
      category,
      arrow
    )

    wrapper.appendChild(content)


    // 커스텀 오버레이에 내용 전달
    overlay.setContent(wrapper)


    // 선택한 마커 위치
    const position = entry.marker.getPosition()


    // 정보창 위치 설정
    overlay.setPosition(position)


    // 선택한 장소로 지도 이동
    map.panTo(position)


    // 지도 위에 정보창 표시
    overlay.setMap(map)


    // 선택한 장소 변경 시 정보창 제거
    return () => {

      overlay.setMap(null)

    }

  }, [ready, error, selectedSpot, spots, onSelect])


  // =========================
  // 4. 지도 오류 처리
  // =========================

  if (error) {

    return (

      <div className='grid h-full place-items-center p-4 text-center text-sm text-red-500'>

        카카오 지도를 불러올 수 없습니다

        <p>{error.message}</p>

      </div>

    )

  }


  return (

    <div className='relative h-full min-h-[300px] w-full'>

      {/* 실제 카카오 지도 */}

      <div
        ref={mapRef}
        className='absolute inset-0 h-full w-full'
      />


      {/* 지도 로딩 화면 */}

      {!ready && (

        <div className='absolute inset-0 z-10 grid place-items-center bg-slate-50 text-sm text-slate-500'>

          지도를 불러오는 중입니다

        </div>

      )}

      {ready && spots.length === 0 && (

        <div className='absolute left-3 top-3 z-10 rounded-lg bg-white p-2 text-xs shadow'>

          표시할 장소가 없습니다

        </div>

      )}

    </div>

  )
}

export default MapView