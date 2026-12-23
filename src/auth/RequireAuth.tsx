import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { useAuth } from './AuthContext';

// Wraps the signed-in pages: redirects to /login when signed out and shows the
// shared navbar (with the profile menu and Logout) above every page.
export default function RequireAuth() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  if (!user) return <Navigate to="/login" replace />;
  return (
    <>
      <Navbar user={user} />
      <div className="page-enter" key={pathname}>
        <Outlet />
      </div>
    </>
  );
}
