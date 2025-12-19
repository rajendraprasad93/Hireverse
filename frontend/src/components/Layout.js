import { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';

export default function Layout({ children }) {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/', label: 'Dashboard', roles: ['HR', 'ADMIN'] },
    { path: '/queue', label: 'My Queue', roles: ['HR', 'ADMIN'] },
    { path: '/my-decisions', label: 'My Decisions', roles: ['HR', 'ADMIN'] },
    { path: '/team-decisions', label: 'Team / Org Decisions', roles: ['ADMIN'] },
    { path: '/audit', label: 'Audit Log', roles: ['ADMIN'] },
  ];

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-slate-900 text-white" data-testid="main-nav">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <h1 className="text-xl font-bold" style={{ fontFamily: 'Manrope' }}>
              HR Decision Layer
            </h1>
            <div className="hidden md:flex space-x-1">
              {filteredNavItems.map(item => (
                <Link
                  key={item.path}
                  to={item.path}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                    location.pathname === item.path
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm">
              <div className="font-medium">{user?.full_name}</div>
              <div className="text-slate-400 text-xs">{user?.role}</div>
            </div>
            <button
              onClick={handleLogout}
              data-testid="logout-button"
              className="btn-secondary text-sm"
            >
              Logout
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}