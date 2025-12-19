import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function CandidateLanding() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    navigate(`/candidate/${encodeURIComponent(email)}`);
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="candidate-landing-page">
      {/* Top Navigation */}
      <nav className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold" style={{ fontFamily: 'Manrope' }}>
            Hireverse
          </h1>
          <Link to="/login" className="text-sm text-slate-300 hover:text-white transition-colors">
            HR / Admin Login →
          </Link>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
              Candidate Portal
            </h1>
            <p className="text-slate-600">
              Check your application status and provide feedback
            </p>
          </div>

          {/* Email Form Card */}
          <div className="card p-8 mb-8">
            <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>
              Enter Your Email
            </h2>
            <p className="text-slate-600 mb-6">
              Enter the email address you used when applying to view your application status.
            </p>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email Address</label>
                <input
                  type="email"
                  data-testid="candidate-email-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field"
                  placeholder="your.email@example.com"
                  autoComplete="email"
                />
                {error && (
                  <p className="mt-2 text-sm text-red-600" data-testid="email-error">{error}</p>
                )}
              </div>

              <button
                type="submit"
                data-testid="check-status-button"
                className="btn-primary w-full py-3"
              >
                View My Applications
              </button>
            </form>
          </div>

          {/* Info Cards */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="card p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-600 font-medium">Track Progress</span>
                <span className="badge badge-low">LIVE</span>
              </div>
              <p className="text-sm text-slate-600">
                View real-time updates on all your applications
              </p>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-600 font-medium">Get Explanations</span>
                <span className="badge badge-ai">TRANSPARENT</span>
              </div>
              <p className="text-sm text-slate-600">
                Receive clear explanations for all decisions
              </p>
            </div>

            <div className="card p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-600 font-medium">Provide Feedback</span>
                <span className="badge badge-medium">OPEN</span>
              </div>
              <p className="text-sm text-slate-600">
                Submit feedback or appeal decisions
              </p>
            </div>
          </div>

          {/* Trust Message */}
          <div className="mt-8 text-center text-sm text-slate-500">
            <p>Every decision is reviewed and authorized by a human reviewer.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
