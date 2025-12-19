import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext, API } from '../App';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('HR');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isRegister) {
        await axios.post(`${API}/auth/register`, {
          email,
          password,
          full_name: fullName,
          role
        });
        // Log in after registration
        const loginRes = await axios.post(`${API}/auth/login`, { email, password });
        login(loginRes.data.access_token, loginRes.data.user);
        navigate('/');
      } else {
        const res = await axios.post(`${API}/auth/login`, { email, password });
        login(res.data.access_token, res.data.user);
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" data-testid="login-page">
      {/* Left side - Image */}
      <div 
        className="hidden lg:flex lg:w-1/2 bg-cover bg-center relative"
        style={{ 
          backgroundImage: `url('https://images.unsplash.com/photo-1618858553936-84170aa4be58?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDJ8MHwxfHNlYXJjaHwxfHxhYnN0cmFjdCUyMGdlb21ldHJpYyUyMG1pbmltYWxpc3QlMjBhcmNoaXRlY3R1cmFsJTIwYmFja2dyb3VuZCUyMGJsdWUlMjB3aGl0ZXxlbnwwfHx8Ymx1ZXwxNzY2MTEzOTcyfDA&ixlib=rb-4.1.0&q=85')` 
        }}
      >
        <div className="absolute inset-0 bg-slate-900 bg-opacity-40 flex items-center justify-center">
          <div className="text-center text-white px-8">
            <h1 className="text-5xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>HR Decision Authorization</h1>
            <p className="text-xl text-slate-200">Where AI proposes, humans decide.</p>
          </div>
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
              {isRegister ? 'Create Account' : 'Welcome Back'}
            </h2>
            <p className="text-slate-600">
              {isRegister ? 'Register to start reviewing decisions' : 'Sign in to continue'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {isRegister && (
              <>
                <div>
                  <label className="block text-sm font-medium mb-2">Full Name</label>
                  <input
                    type="text"
                    data-testid="fullname-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Role</label>
                  <select
                    data-testid="role-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="input-field"
                  >
                    <option value="HR">HR Reviewer</option>
                    <option value="ADMIN">Admin / Ethics Owner</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium mb-2">Email</label>
              <input
                type="email"
                data-testid="email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Password</label>
              <input
                type="password"
                data-testid="password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>

            {error && (
              <div className="text-red-600 text-sm bg-red-50 p-3 rounded" data-testid="error-message">
                {error}
              </div>
            )}

            <button
              type="submit"
              data-testid="submit-button"
              disabled={loading}
              className="w-full btn-primary py-3 text-base"
            >
              {loading ? 'Please wait...' : (isRegister ? 'Register' : 'Sign In')}
            </button>
          </form>

          <div className="mt-6 text-center space-y-3">
            <button
              onClick={() => setIsRegister(!isRegister)}
              data-testid="toggle-mode-button"
              className="text-blue-600 hover:underline text-sm"
            >
              {isRegister ? 'Already have an account? Sign in' : "Don't have an account? Register"}
            </button>
            
            <div className="pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-500 mb-2">Are you a candidate?</p>
              <a
                href="/candidate-portal"
                className="text-blue-600 hover:underline text-sm font-medium"
              >
                Check your application status →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}