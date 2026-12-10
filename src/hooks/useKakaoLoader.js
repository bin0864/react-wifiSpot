import { useEffect, useState } from 'react'

let kakaoPromise

const useKakaoLoader = () => {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (window.kakao?.maps?.Map) {
      setReady(true)
      return
    }

    const key = import.meta.env.VITE_KAKAO_APP_KEY?.trim()

    console.log('카카오 API 키 존재 여부:', !!key)
    console.log('카카오 API 키 길이:', key?.length)

    if (!key) {
      setError(new Error('VITE_KAKAO_APP_KEY 없음'))
      return
    }

    if (!kakaoPromise) {
      kakaoPromise = new Promise((resolve, reject) => {
        const loadKakao = () => {
          if (!window.kakao?.maps?.load) {
            reject(new Error('카카오 SDK 초기화 실패'))
            return
          }

          window.kakao.maps.load(() => {
            resolve(window.kakao)
          })
        }

        const existing = document.querySelector(
          'script[data-kakao-sdk="true"]'
        )

        if (window.kakao?.maps?.load) {
          loadKakao()
          return
        }

        if (existing) {
          existing.addEventListener('load', loadKakao, {
            once: true
          })

          existing.addEventListener('error', () => {
            reject(new Error('카카오 SDK 로드 실패'))
          }, {
            once: true
          })

          return
        }

        const script = document.createElement('script')

        script.dataset.kakaoSdk = 'true'
        script.async = true

        script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=c1b15dae364b51467faefb1ff80ca096&autoload=false`

        script.onload = loadKakao

        script.onerror = () => {
          script.remove()
          reject(new Error('카카오 SDK 로드 실패'))
        }

        document.head.appendChild(script)
      }).catch(e => {
        kakaoPromise = null
        throw e
      })
    }

    let cancelled = false

    kakaoPromise
      .then(() => {
        if (!cancelled) {
          setReady(true)
          setError(null)
        }
      })
      .catch(e => {
        console.error('카카오 지도 오류:', e)

        if (!cancelled) {
          setReady(false)
          setError(e)
        }
      })

    return () => {
      cancelled = true
    }

  }, [])

  return [ready, error]
}

export default useKakaoLoader