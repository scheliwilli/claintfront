import { Link, NavLink } from 'react-router-dom';
import './Header.css';

export default function Header({ active = null, showNav = true }) {
  return (
    <header className="app-header">
      <Link to={showNav ? '/home' : '/'} className="app-header__logo">
        claint
      </Link>
      {showNav && (
        <nav className="app-header__nav">
          <NavLink
            to="/dialogs"
            className={({ isActive }) =>
              `nav-pill ${isActive || active === 'dialogs' ? 'nav-pill--active' : ''}`
            }
          >
            Мои диалоги
          </NavLink>
          <NavLink
            to="/profile"
            className={({ isActive }) =>
              `nav-link ${isActive || active === 'profile' ? 'nav-pill nav-pill--active' : ''}`
            }
          >
            Профиль
          </NavLink>
        </nav>
      )}
    </header>
  );
}
