import React, { createContext, useContext } from 'react'
import useFavorites from '../hooks/useFavorites'


// 즐겨찾기 Context 생성
const FavoritesContext = createContext(null)


// =========================
// Favorites Provider
// =========================

export const FavoritesProvider = ({ children }) => {

  const value = useFavorites()

  return (

    <FavoritesContext.Provider value={value}>

      {children}

    </FavoritesContext.Provider>

  )

}


// =========================
// Context 사용 Hook
// =========================

export const useFavoritesContext = () => {

  const ctx = useContext(FavoritesContext)

  if (!ctx) {

    throw new Error(
      'useFavoritesContext must be used within FavoritesProvider'
    )

  }

  return ctx

}