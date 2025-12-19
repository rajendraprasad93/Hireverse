import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Layout from '../components/Layout';
import { AuthContext, API } from '../App';

export default function DecisionDetail() {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [decision, setDecision] = useState(null);
  const [action, setAction] = useState('APPROVE');
  const [justification, setJustification] = useState('');
  const [finalDecision, setFinalDecision] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadDecision = async () => {
      try {
        const res = await axios.get(`${API}/decisions/${id}`);
        setDecision(res.data);
        if (res.data.final_decision) {
          setFinalDecision(res.data.final_decision);
        }
      } catch (err) {
        console.error('Error loading decision:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDecision();
  }, [id]);



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!justification.trim()) {
      alert('Please provide a justification for your decision.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/decisions/${id}/authorize`, {
        action,
        justification,
        final_decision: action === 'MODIFY' ? finalDecision : null
      });
      alert('Decision authorized successfully!');
      navigate('/queue');
    } catch (err) {
      alert('Error authorizing decision: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading decision...</div>
      </Layout>
    );
  }

  if (!decision) {
    return (
      <Layout>
        <div className="text-center py-12">Decision not found.</div>
      </Layout>
    );
  }

  const isAlreadyAuthorized = decision.status !== 'PENDING';

  return (
    <Layout>
      <div className="max-w-3xl mx-auto" data-testid="decision-detail-page">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-3xl font-bold" style={{ fontFamily: 'Manrope' }}>
              Decision Authorization
            </h1>
            <span className={`badge badge-${decision.risk_level.toLowerCase()}`}>
              {decision.risk_level} RISK
            </span>
          </div>
          <p className="text-slate-600">Review AI proposal and authorize the final decision</p>
        </div>

        {/* Candidate Info */}
        <div className="card p-6 mb-6">
          <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>Candidate Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-slate-600 mb-1">Name</div>
              <div className="font-medium">{decision.candidate_name}</div>
            </div>
            <div>
              <div className="text-sm text-slate-600 mb-1">Email</div>
              <div className="font-medium mono text-sm">{decision.candidate_email}</div>
            </div>
            <div>
              <div className="text-sm text-slate-600 mb-1">Position</div>
              <div className="font-medium">{decision.position}</div>
            </div>
            <div>
              <div className="text-sm text-slate-600 mb-1">Department</div>
              <div className="font-medium">{decision.department}</div>
            </div>
          </div>
        </div>

        {/* AI Proposal Section */}
        <div className="card p-6 mb-6 border-l-4 border-purple-500">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xl font-bold" style={{ fontFamily: 'Manrope' }}>AI Proposal</h2>
            <span className="badge badge-ai">AI GENERATED</span>
          </div>
          
          <div className="mb-4">
            <div className="text-sm text-slate-600 mb-2">Recommendation</div>
            <div className="bg-purple-50 p-4 rounded">
              <div className="font-bold text-purple-900 mb-2">{decision.decision_type}</div>
              <p className="text-slate-700">{decision.ai_proposal}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <div className="text-sm text-slate-600 mb-1">AI Confidence</div>
              <div className="mono font-bold text-lg">{(decision.ai_confidence * 100).toFixed(1)}%</div>
            </div>
            <div>
              <div className="text-sm text-slate-600 mb-1">Created</div>
              <div className="mono text-sm">{new Date(decision.created_at).toLocaleString()}</div>
            </div>
          </div>

          {decision.risk_indicators.length > 0 && (
            <div>
              <div className="text-sm font-medium text-red-700 mb-2">Risk Indicators</div>
              <div className="space-y-1">
                {decision.risk_indicators.map((indicator, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-sm">
                    <span className="text-red-600 mt-1">⚠</span>
                    <span className="text-slate-700">{indicator}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Authorization Section */}
        {isAlreadyAuthorized ? (
          <div className="card p-6 border-l-4 border-blue-500">
            <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>Human Decision (Authorized)</h2>
            <div className="space-y-3">
              <div>
                <div className="text-sm text-slate-600 mb-1">Status</div>
                <span className="badge badge-low">{decision.status}</span>
              </div>
              <div>
                <div className="text-sm text-slate-600 mb-1">Authorized By</div>
                <div className="font-medium">{decision.authorized_by_name}</div>
              </div>
              <div>
                <div className="text-sm text-slate-600 mb-1">Justification</div>
                <div className="bg-slate-50 p-4 rounded text-slate-700">{decision.justification}</div>
              </div>
              {decision.final_decision && (
                <div>
                  <div className="text-sm text-slate-600 mb-1">Final Decision</div>
                  <div className="bg-blue-50 p-4 rounded text-slate-700">{decision.final_decision}</div>
                </div>
              )}
              <div>
                <div className="text-sm text-slate-600 mb-1">Authorized At</div>
                <div className="mono text-sm">{new Date(decision.authorized_at).toLocaleString()}</div>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="card p-6 border-l-4 border-blue-500">
            <div className="mb-4">
              <div className="text-sm font-medium text-blue-900 mb-2">
                You are authorizing this decision as: <span className="font-bold">{user?.full_name}</span>, {user?.role}
              </div>
              <div className="text-xs text-slate-600 bg-blue-50 p-3 rounded">
                ⚠ This action affects a real person's career. Your justification will be recorded and may be shared with internal reviewers and the candidate.
              </div>
            </div>

            <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>Your Authorization</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Action</label>
              <select
                data-testid="action-select"
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="input-field"
              >
                <option value="APPROVE">Approve (Accept AI proposal as-is)</option>
                <option value="MODIFY">Modify (Accept with changes)</option>
                <option value="PAUSE">Pause (Need more information)</option>
                <option value="REJECT">Reject (Disagree with AI proposal)</option>
              </select>
            </div>

            {action === 'MODIFY' && (
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Modified Decision</label>
                <textarea
                  data-testid="final-decision-input"
                  value={finalDecision}
                  onChange={(e) => setFinalDecision(e.target.value)}
                  className="input-field"
                  placeholder="Describe your modified decision..."
                  required
                />
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Justification (Required)</label>
              <textarea
                data-testid="justification-input"
                value={justification}
                onChange={(e) => setJustification(e.target.value)}
                className="input-field"
                placeholder="Provide a clear justification for your decision. This will be part of the permanent record."
                required
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                data-testid="submit-authorization-button"
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? 'Submitting...' : 'Authorize Decision'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/queue')}
                className="btn-secondary"
                data-testid="cancel-button"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </Layout>
  );
}