import React from 'react'
import { NavLink } from 'react-router-dom'

const Icon = ({ name, size = 20 }) => {
  const icons = {
    map: (
      <>
        <path d='M3 6 9 3l6 3 6-3v15l-6 3-6-3-6 3V6Z' />
        <path d='M9 3v15M15 6v15' />
      </>
    ),

    heart: (
      <path d='M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z' />
    ),

    info: (
      <>
        <circle
          cx='12'
          cy='12'
          r='9'
        />

        <path d='M12 11v5M12 8h.01' />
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
      strokeWidth='1.8'
      strokeLinecap='round'
      strokeLinejoin='round'
      aria-hidden='true'
    >
      {icons[name]}
    </svg>
  )
}

const menus = [
  {
    to: '/map',
    label: 'Map',
    icon: 'map'
  },
  {
    to: '/favorites',
    label: 'My Pocket',
    icon: 'heart'
  },
  {
    to: '/about',
    label: 'About',
    icon: 'info'
  }
]

const Header = () => {
  return (
    <header className='brand-sidebar'>

      <div className='brand-sidebar-inner'>

        <NavLink
          to='/map'
          className='brand-logo'
          aria-label='SNACK POCKET! 홈'
        >

          <div className='brand-logo-symbol'>

            <img
              src='/favicon.svg?v=2'
              alt=''
              draggable={false}
            />

          </div>

          <div className='brand-logo-text'>

            <span>SNACK</span>
            <span>POCKET!</span>

          </div>

        </NavLink>

        <nav
          className='brand-navigation'
          aria-label='주 메뉴'
        >

          {menus.map(menu => (

            <NavLink
              key={menu.to}
              to={menu.to}
              className={({ isActive }) =>
                `brand-nav-link ${
                  isActive ? 'active' : ''
                }`
              }
            >

              <Icon name={menu.icon} />

              <span>{menu.label}</span>

            </NavLink>

          ))}

        </nav>

        <div className='brand-footer'>

          Small bites,

          <br />

          big joy.

        </div>

      </div>

    </header>
  )
}

export default Header