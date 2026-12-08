
import React, { useEffect, useRef } from 'react'
import useKakaoLoader from '../hooks/useKakaoLoader'

const MapView = () => {
  const mapRef = useRef(null)
  const mapInstanceRef = useRef(null)
  const infoRef = useRef(null)

  const [ready, error] = useKakaoLoader()

  useEffect(() => {
    if (!ready || !mapRef.current) return
    if (mapInstanceRef.current) return

    const { kakao } = window
    const options = {
      center: new kakao.maps.LatLng(37.5665, 126.9780),
      level: 5
    }

    const map = new kakao.maps.Map(
      mapRef.current,
      options
    )

    mapInstanceRef.current = map
    
    infoRef.current = new kakao.maps.InfoWindow({
      zIndex: 1
    })

  }, [ready])

  if (error) {
    return (
      <div className='text-sm text-red-500'>
        카카오 지도를 불러올 수 없습니다
      </div>
    )
  }

  return (
    <div className='relative h-full min-h-[300px] w-full'>

      {!ready && (
        <div className='absolute inset-0 grid place-items-center text-sm text-slate-500'>
          지도를 불러오는 중입니다
        </div>
      )}

      <div
        ref={mapRef}
        className='h-full min-h-[300px] w-full'
      />

    </div>
  )
}

export default MapView
