import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { AuthContext, API } from '../App';

export default function HRDashboard() {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState(null);
  const [recentDecisions, setRecentDecisions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const [statsRes, decisionsRes] = await Promise.all([
        axios.get(`${API}/stats`),
        axios.get(`${API}/decisions?my_queue=true`)
      ]);
      setStats(statsRes.data);
      setRecentDecisions(decisionsRes.data.slice(0, 5));
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div data-testid="hr-dashboard">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
            Welcome back, {user?.full_name}
          </h1>
          <p className="text-slate-600">Your decision authorization dashboard</p>
        </div>

        {/* Control Room Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="card p-6" data-testid="stat-my-pending">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600 font-medium">My Pending</span>
              <span className="badge badge-medium">URGENT</span>
            </div>
            <div className="text-3xl font-bold mono">{stats?.my_pending || 0}</div>
          </div>

          <div className="card p-6" data-testid="stat-high-risk">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600 font-medium">High Risk Pending</span>
              <span className="badge badge-high">HIGH</span>
            </div>
            <div className="text-3xl font-bold mono">{stats?.high_risk_pending || 0}</div>
          </div>

          <div className="card p-6" data-testid="stat-all-pending">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600 font-medium">All Pending</span>
            </div>
            <div className="text-3xl font-bold mono">{stats?.pending_decisions || 0}</div>
          </div>

          <div className="card p-6" data-testid="stat-total">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-slate-600 font-medium">Total Decisions</span>
            </div>
            <div className="text-3xl font-bold mono">{stats?.total_decisions || 0}</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link to="/queue" className="card p-6 hover:shadow-lg transition-shadow" data-testid="quick-action-queue">
            <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>Review My Queue</h3>
            <p className="text-slate-600 mb-4">View and authorize AI proposals assigned to you</p>
            <div className="text-blue-600 font-medium">Go to Queue →</div>
          </Link>

          <Link to="/my-decisions" className="card p-6 hover:shadow-lg transition-shadow" data-testid="quick-action-history">
            <h3 className="text-xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>My Decision History</h3>
            <p className="text-slate-600 mb-4">Review your past authorizations and justifications</p>
            <div className="text-blue-600 font-medium">View History →</div>
          </Link>
        </div>

        {/* Recent Decisions */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>Recent Assignments</h2>
          {recentDecisions.length === 0 ? (
            <p className="text-slate-600" data-testid="no-decisions-message">No pending decisions assigned to you.</p>
          ) : (
            <div className="space-y-3">
              {recentDecisions.map(decision => (
                <Link
                  key={decision.id}
                  to={`/decision/${decision.id}`}
                  data-testid={`decision-card-${decision.id}`}
                  className="block p-4 border border-slate-200 rounded hover:border-blue-500 transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">{decision.candidate_name} - {decision.position}</div>
                    <div className="flex items-center space-x-2">
                      <span className={`badge badge-${decision.risk_level.toLowerCase()}`}>{decision.risk_level}</span>
                      <span className="badge badge-ai">AI PROPOSAL</span>
                    </div>
                  </div>
                  <div className="text-sm text-slate-600">
                    {decision.decision_type} · {decision.department}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}