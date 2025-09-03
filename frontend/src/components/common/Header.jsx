import { Link, useLocation } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';
import ThemeToggle from './ThemeToggle';

const Header = () => {
  const location = useLocation();

  const isActiveRoute = (path) => location.pathname === path;

  return (
    <header style={{
      backgroundColor: 'var(--bg-primary)',
      borderBottom: '1px solid var(--border-color)',
      padding: '1rem 0',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div className="container">
        <nav style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <Link 
            to={ROUTES.HOME}
            style={{
              fontSize: '1.5rem',
              fontWeight: '700',
              color: 'var(--primary-color)',
              textDecoration: 'none'
            }}
          >
            Todo App
          </Link>
          
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link
                to={ROUTES.HOME}
                style={{
                  color: isActiveRoute(ROUTES.HOME) ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: isActiveRoute(ROUTES.HOME) ? '600' : '400',
                  textDecoration: 'none'
                }}
              >
                Home
              </Link>
              <Link
                to={ROUTES.TODOS}
                style={{
                  color: isActiveRoute(ROUTES.TODOS) ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: isActiveRoute(ROUTES.TODOS) ? '600' : '400',
                  textDecoration: 'none'
                }}
              >
                Todos
              </Link>
              <Link
                to={ROUTES.ABOUT}
                style={{
                  color: isActiveRoute(ROUTES.ABOUT) ? 'var(--primary-color)' : 'var(--text-secondary)',
                  fontWeight: isActiveRoute(ROUTES.ABOUT) ? '600' : '400',
                  textDecoration: 'none'
                }}
              >
                About
              </Link>
            </div>
            <ThemeToggle size="small" />
          </div>
        </nav>
      </div>
    </header>
  );
};

export default Header;