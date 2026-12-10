import React from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'

const Layout = () => {
  return (
    <div className='app-layout'>

      <Header />

      <main className='app-main'>

        <Outlet />

      </main>

    </div>
  )
}

export default Layout