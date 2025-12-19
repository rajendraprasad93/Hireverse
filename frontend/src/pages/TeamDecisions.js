import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { API } from '../App';

export default function TeamDecisions() {
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    byStatus: {},
    byRisk: {},
    byType: {}
  });

  useEffect(() => {
    loadDecisions();
  }, []);

  const loadDecisions = async () => {
    try {
      const res = await axios.get(`${API}/decisions`);
      setDecisions(res.data);
      
      // Calculate stats
      const byStatus = {};
      const byRisk = {};
      const byType = {};
      
      res.data.forEach(d => {
        byStatus[d.status] = (byStatus[d.status] || 0) + 1;
        byRisk[d.risk_level] = (byRisk[d.risk_level] || 0) + 1;
        byType[d.decision_type] = (byType[d.decision_type] || 0) + 1;
      });
      
      setStats({
        total: res.data.length,
        byStatus,
        byRisk,
        byType
      });
    } catch (err) {
      console.error('Error loading decisions:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading organization decisions...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div data-testid="team-decisions-page">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>Team / Organization Decisions</h1>
          <p className="text-slate-600">Aggregated view of all decisions for oversight</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="card p-6" data-testid="stat-total">
            <div className="text-sm text-slate-600 mb-2">Total Decisions</div>
            <div className="text-3xl font-bold mono">{stats.total}</div>
          </div>
          
          <div className="card p-6" data-testid="stat-pending">
            <div className="text-sm text-slate-600 mb-2">Pending</div>
            <div className="text-3xl font-bold mono">{stats.byStatus['PENDING'] || 0}</div>
          </div>
          
          <div className="card p-6" data-testid="stat-authorized">
            <div className="text-sm text-slate-600 mb-2">Authorized</div>
            <div className="text-3xl font-bold mono">{stats.byStatus['AUTHORIZED'] || 0}</div>
          </div>
          
          <div className="card p-6" data-testid="stat-high-risk">
            <div className="text-sm text-slate-600 mb-2">High Risk</div>
            <div className="text-3xl font-bold mono text-red-600">{stats.byRisk['HIGH'] || 0}</div>
          </div>
        </div>

        {/* Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="card p-6">
            <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Manrope' }}>By Status</h3>
            <div className="space-y-2">
              {Object.entries(stats.byStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <span className="text-slate-700">{status}</span>
                  <span className="mono font-bold">{count}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'Manrope' }}>By Decision Type</h3>
            <div className="space-y-2">
              {Object.entries(stats.byType).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-slate-700">{type}</span>
                  <span className="mono font-bold">{count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* All Decisions Table */}
        <div className="card p-6">
          <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>All Decisions</h2>
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="decisions-table">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Candidate</th>
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Position</th>
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Type</th>
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Risk</th>
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Status</th>
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Assigned To</th>
                  <th className="text-left py-3 px-2 text-sm font-bold text-slate-700">Date</th>
                </tr>
              </thead>
              <tbody>
                {decisions.map(decision => (
                  <tr key={decision.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`table-row-${decision.id}`}>
                    <td className="py-4 px-2">
                      <Link to={`/decision/${decision.id}`} className="font-medium text-blue-600 hover:underline">
                        {decision.candidate_name}
                      </Link>
                    </td>
                    <td className="py-4 px-2 text-sm text-slate-700">{decision.position}</td>
                    <td className="py-4 px-2 text-sm text-slate-700">{decision.decision_type}</td>
                    <td className="py-4 px-2">
                      <span className={`badge badge-${decision.risk_level.toLowerCase()}`}>{decision.risk_level}</span>
                    </td>
                    <td className="py-4 px-2 text-sm text-slate-700">{decision.status}</td>
                    <td className="py-4 px-2 text-sm text-slate-700">{decision.assigned_to_name}</td>
                    <td className="py-4 px-2 text-xs mono text-slate-600">{new Date(decision.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  );
}