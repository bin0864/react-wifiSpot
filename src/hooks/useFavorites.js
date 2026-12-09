import { useCallback, useEffect, useState } from 'react'

const STORAGE_KEY = 'wifi-spot-favorites'

// 저장된 즐겨찾기 가져오기
const getStoredFavorites = () => {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        const data = raw ? JSON.parse(raw) : []

        return Array.isArray(data) ? data : []
    } catch {
        return []
    }
}

// 동일한 장소인지 비교
export const isSameSpot = (a, b) => {
    if (!a || !b) return false

    if (a.id != null && b.id != null) {
        return a.id === b.id
    }

    return (
        a.name === b.name &&
        a.lat === b.lat &&
        a.lng === b.lng
    )
}

const useFavorites = () => {

    const [favorites, setFavorites] =
        useState(getStoredFavorites)

    // localStorage 저장
    useEffect(() => {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(favorites)
            )
        } catch (error) {
            console.error(error)
        }
    }, [favorites])

    // 즐겨찾기 추가
    const add = useCallback((spot) => {
        setFavorites(prev => {
            if (prev.some(f => isSameSpot(f, spot))) {
                return prev
            }

            return [...prev, spot]
        })
    }, [])

    // 즐겨찾기 삭제
    const remove = useCallback((spot) => {
        setFavorites(prev =>
            prev.filter(f => !isSameSpot(f, spot))
        )
    }, [])

    // 즐겨찾기 추가 및 해제
    const toggle = useCallback((spot) => {
        setFavorites(prev => {
            const exists = prev.some(f =>
                isSameSpot(f, spot)
            )

            if (exists) {
                return prev.filter(f =>
                    !isSameSpot(f, spot)
                )
            }

            return [...prev, spot]
        })
    }, [])

    // 즐겨찾기 등록 여부 확인
    const isFavorite = useCallback((spot) => {
        return favorites.some(f =>
            isSameSpot(f, spot)
        )
    }, [favorites])

    return {
        favorites,
        add,
        remove,
        toggle,
        isFavorite
    }
}

export default useFavorites