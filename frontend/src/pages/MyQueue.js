import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { API } from '../App';

export default function MyQueue() {
  const [decisions, setDecisions] = useState([]);
  const [filter, setFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDecisions = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/decisions?my_queue=true&status=${filter}`);
        setDecisions(res.data);
      } catch (err) {
        console.error('Error loading decisions:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDecisions();
  }, [filter]);



  return (
    <Layout>
      <div data-testid="my-queue-page">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>My Decision Queue</h1>
          <p className="text-slate-600">AI proposals requiring your authorization</p>
        </div>

        {/* Filters */}
        <div className="flex space-x-2 mb-6">
          {['PENDING', 'AUTHORIZED', 'MODIFIED', 'PAUSED', 'REJECTED'].map(status => (
            <button
              key={status}
              data-testid={`filter-${status.toLowerCase()}`}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded text-sm font-medium transition-colors ${
                filter === status
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>

        {/* Decision List */}
        {loading ? (
          <div className="text-center py-12">Loading decisions...</div>
        ) : decisions.length === 0 ? (
          <div className="card p-8 text-center" data-testid="no-decisions-message">
            <p className="text-slate-600">No {filter.toLowerCase()} decisions found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {decisions.map(decision => (
              <Link
                key={decision.id}
                to={`/decision/${decision.id}`}
                data-testid={`decision-item-${decision.id}`}
                className="card p-6 block hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold mb-1" style={{ fontFamily: 'Manrope' }}>
                      {decision.candidate_name}
                    </h3>
                    <p className="text-slate-600">{decision.position} · {decision.department}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`badge badge-${decision.risk_level.toLowerCase()}`}>{decision.risk_level} RISK</span>
                    <span className="text-xs text-slate-500 mono">
                      {new Date(decision.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-sm font-medium text-slate-700 mb-1">AI Proposal:</div>
                  <div className="text-sm text-slate-600 bg-purple-50 p-3 rounded border border-purple-100">
                    {decision.ai_proposal}
                  </div>
                </div>

                {decision.risk_indicators.length > 0 && (
                  <div>
                    <div className="text-sm font-medium text-slate-700 mb-1">Risk Indicators:</div>
                    <div className="flex flex-wrap gap-2">
                      {decision.risk_indicators.map((indicator, idx) => (
                        <span key={idx} className="text-xs bg-red-50 text-red-700 px-2 py-1 rounded">
                          {indicator}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
                  <span className="text-sm text-slate-600">
                    Type: <span className="font-medium">{decision.decision_type}</span>
                  </span>
                  <span className="text-blue-600 font-medium">Review →</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}