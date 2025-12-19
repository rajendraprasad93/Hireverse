import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import CandidateLayout from '../components/CandidateLayout';
import { API } from '../App';

export default function CandidateStatus() {
  const { email } = useParams();
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStatus = async () => {
      try {
        const res = await axios.get(`${API}/candidate/status/${email}`);
        setDecisions(res.data);
      } catch (err) {
        console.error('Error loading status:', err);
      } finally {
        setLoading(false);
      }
    };
    loadStatus();
  }, [email]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'AUTHORIZED': return 'badge-low';
      case 'REJECTED': return 'badge-high';
      case 'PENDING': return 'badge-medium';
      default: return 'badge-medium';
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'AUTHORIZED': return 'APPROVED';
      case 'REJECTED': return 'NOT SELECTED';
      case 'PENDING': return 'UNDER REVIEW';
      case 'MODIFIED': return 'UPDATED';
      case 'PAUSED': return 'ON HOLD';
      default: return status;
    }
  };

  // Calculate stats
  const stats = {
    total: decisions.length,
    pending: decisions.filter(d => d.status === 'PENDING').length,
    approved: decisions.filter(d => d.status === 'AUTHORIZED').length,
    rejected: decisions.filter(d => d.status === 'REJECTED').length,
  };

  if (loading) {
    return (
      <CandidateLayout email={email}>
        <div className="text-center py-12">Loading your applications...</div>
      </CandidateLayout>
    );
  }

  return (
    <CandidateLayout email={email}>
      <div data-testid="candidate-status-page">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
            My Applications
          </h1>
          <p className="text-slate-600">Track the status of your job applications</p>
        </div>

        {decisions.length === 0 ? (
          <div className="card p-12 text-center" data-testid="no-applications-message">
            <div className="text-slate-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h2 className="text-xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
              No Applications Found
            </h2>
            <p className="text-slate-600 mb-6">
              We couldn't find any applications for {email}
            </p>
            <Link to="/candidate-portal" className="btn-secondary">
              Try Different Email
            </Link>
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
              <div className="card p-6" data-testid="stat-total">
                <div className="text-sm text-slate-600 font-medium mb-2">Total Applications</div>
                <div className="text-3xl font-bold mono">{stats.total}</div>
              </div>

              <div className="card p-6" data-testid="stat-pending">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 font-medium">Under Review</span>
                  <span className="badge badge-medium">PENDING</span>
                </div>
                <div className="text-3xl font-bold mono">{stats.pending}</div>
              </div>

              <div className="card p-6" data-testid="stat-approved">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 font-medium">Approved</span>
                  <span className="badge badge-low">SUCCESS</span>
                </div>
                <div className="text-3xl font-bold mono">{stats.approved}</div>
              </div>

              <div className="card p-6" data-testid="stat-rejected">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-slate-600 font-medium">Not Selected</span>
                </div>
                <div className="text-3xl font-bold mono">{stats.rejected}</div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <Link 
                to={`/candidate/${email}/feedback`} 
                className="card p-6 hover:shadow-lg transition-shadow"
              >
                <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
                  Submit Feedback
                </h3>
                <p className="text-slate-600 mb-4">
                  Have questions or want to appeal a decision? Let us know.
                </p>
                <div className="text-blue-600 font-medium">Submit Feedback →</div>
              </Link>

              <div className="card p-6 bg-slate-50">
                <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
                  Need Help?
                </h3>
                <p className="text-slate-600 mb-4">
                  All decisions are reviewed by human reviewers. We aim to respond to feedback within 5 business days.
                </p>
                <div className="text-slate-500 text-sm">Human-authorized decisions</div>
              </div>
            </div>

            {/* Applications List */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>
                Application Details
              </h2>
              <div className="space-y-4">
                {decisions.map(decision => (
                  <div
                    key={decision.id}
                    data-testid={`application-${decision.id}`}
                    className="p-4 border border-slate-200 rounded hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-lg font-bold" style={{ fontFamily: 'Manrope' }}>
                          {decision.position}
                        </h3>
                        <p className="text-slate-600">{decision.department}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`badge ${getStatusBadge(decision.status)}`}>
                          {getStatusLabel(decision.status)}
                        </span>
                      </div>
                    </div>

                    <div className="bg-slate-50 p-3 rounded mb-3">
                      <div className="text-sm text-slate-600">{decision.explanation}</div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500 mono">
                        Applied: {new Date(decision.created_at).toLocaleDateString()}
                      </span>
                      <Link
                        to={`/candidate/${email}/feedback?decision=${decision.id}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        Questions? →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </CandidateLayout>
  );
}
