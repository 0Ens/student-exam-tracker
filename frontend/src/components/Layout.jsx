import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          Exam Tracker
        </Link>
        {user && (
          <nav aria-label="Main">
            <div className="nav-links">
              <NavLink to="/" end>
                Dashboard
              </NavLink>
              <NavLink to="/courses">Courses</NavLink>
              <NavLink to="/search">Search</NavLink>
            </div>
            <div className="nav-user">
              <span className="muted user-name">{user.name}</span>
              <button type="button" className="secondary" onClick={onLogout}>
                Log out
              </button>
            </div>
          </nav>
        )}
      </header>
      <main className="container">
        <Outlet />
      </main>
    </>
  );
}
