import { Link, useLocation, useParams } from 'react-router-dom';

export default function CandidateLayout({ children, email }) {
  const location = useLocation();
  const params = useParams();
  const candidateEmail = email || params.email;

  const navItems = [
    { path: `/candidate/${candidateEmail}`, label: 'My Applications' },
    { path: `/candidate/${candidateEmail}/feedback`, label: 'Submit Feedback' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation */}
      <nav className="bg-slate-900 text-white" data-testid="candidate-nav">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <Link to="/candidate-portal" className="text-xl font-bold" style={{ fontFamily: 'Manrope' }}>
              Hireverse
            </Link>
            {candidateEmail && (
              <div className="hidden md:flex space-x-1">
                {navItems.map(item => (
                  <Link
                    key={item.path}
                    to={item.path}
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
            )}
          </div>
          <div className="flex items-center space-x-4">
            {candidateEmail && (
              <div className="text-sm text-right">
                <div className="text-slate-400 text-xs">Viewing as</div>
                <div className="font-medium">{candidateEmail}</div>
              </div>
            )}
            <Link
              to="/candidate-portal"
              className="btn-secondary text-sm"
            >
              Change Email
            </Link>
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
