import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { AuthContext, API } from '../App';

export default function MyDecisions() {
  const { user } = useContext(AuthContext);
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDecisions();
  }, []);

  const loadDecisions = async () => {
    try {
      const res = await axios.get(`${API}/decisions?my_queue=true`);
      // Filter only decisions authorized by current user
      const myDecisions = res.data.filter(d => d.authorized_by === user.id);
      setDecisions(myDecisions);
    } catch (err) {
      console.error('Error loading decisions:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div data-testid="my-decisions-page">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>My Decision History</h1>
          <p className="text-slate-600">Review all decisions you have authorized</p>
        </div>

        {loading ? (
          <div className="text-center py-12">Loading your decisions...</div>
        ) : decisions.length === 0 ? (
          <div className="card p-8 text-center" data-testid="no-decisions-message">
            <p className="text-slate-600">You haven't authorized any decisions yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {decisions.map(decision => (
              <div key={decision.id} className="card p-6" data-testid={`decision-history-${decision.id}`}>
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-bold mb-1" style={{ fontFamily: 'Manrope' }}>
                      {decision.candidate_name}
                    </h3>
                    <p className="text-slate-600">{decision.position} · {decision.department}</p>
                  </div>
                  <div className="flex flex-col items-end space-y-2">
                    <span className={`badge badge-${decision.risk_level.toLowerCase()}`}>{decision.risk_level} RISK</span>
                    <span className={`badge ${decision.status === 'AUTHORIZED' ? 'badge-low' : 'badge-medium'}`}>
                      {decision.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                  <div>
                    <div className="text-slate-600 mb-1">Decision Type</div>
                    <div className="font-medium">{decision.decision_type}</div>
                  </div>
                  <div>
                    <div className="text-slate-600 mb-1">Authorized At</div>
                    <div className="font-medium mono">{new Date(decision.authorized_at).toLocaleDateString()}</div>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="text-sm font-medium text-slate-700 mb-1">Your Justification:</div>
                  <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded">
                    {decision.justification}
                  </div>
                </div>

                {decision.final_decision && (
                  <div className="mb-3">
                    <div className="text-sm font-medium text-slate-700 mb-1">Modified Decision:</div>
                    <div className="text-sm text-slate-700 bg-blue-50 p-3 rounded">
                      {decision.final_decision}
                    </div>
                  </div>
                )}

                <Link
                  to={`/decision/${decision.id}`}
                  className="text-blue-600 text-sm font-medium hover:underline"
                  data-testid={`view-detail-${decision.id}`}
                >
                  View Full Details →
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}