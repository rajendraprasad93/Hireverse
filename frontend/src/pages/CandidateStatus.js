import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { API } from '../App';

export default function CandidateStatus() {
  const { email } = useParams();
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackForm, setFeedbackForm] = useState({
    message: '',
    type: 'FEEDBACK',
    decision_id: ''
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadStatus();
  }, [email]);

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

  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!feedbackForm.decision_id) {
      alert('Please select a decision to provide feedback on.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/feedback`, {
        candidate_email: email,
        decision_id: feedbackForm.decision_id,
        message: feedbackForm.message,
        feedback_type: feedbackForm.type
      });
      alert('Feedback submitted successfully!');
      setFeedbackForm({ message: '', type: 'FEEDBACK', decision_id: '' });
    } catch (err) {
      alert('Error submitting feedback: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50" data-testid="candidate-status-page">
      <div className="bg-slate-900 text-white py-6">
        <div className="max-w-4xl mx-auto px-6">
          <h1 className="text-3xl font-bold" style={{ fontFamily: 'Manrope' }}>Application Status</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {loading ? (
          <div className="text-center py-12">Loading your application status...</div>
        ) : decisions.length === 0 ? (
          <div className="card p-8 text-center" data-testid="no-applications-message">
            <p className="text-slate-600">No applications found for {email}</p>
          </div>
        ) : (
          <>
            {/* Applications */}
            <div className="mb-8">
              <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>Your Applications</h2>
              <div className="space-y-4">
                {decisions.map(decision => (
                  <div key={decision.id} className="card p-6" data-testid={`application-${decision.id}`}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="text-xl font-bold mb-1" style={{ fontFamily: 'Manrope' }}>
                          {decision.position}
                        </h3>
                        <p className="text-slate-600">{decision.department}</p>
                      </div>
                      <span className={`badge ${
                        decision.status === 'AUTHORIZED' ? 'badge-low' :
                        decision.status === 'REJECTED' ? 'badge-high' :
                        'badge-medium'
                      }`}>
                        {decision.status}
                      </span>
                    </div>

                    <div className="mb-3">
                      <div className="text-sm text-slate-600 mb-1">Status</div>
                      <div className="text-slate-700">{decision.explanation}</div>
                    </div>

                    <div className="text-xs text-slate-500 mono">
                      Applied: {new Date(decision.created_at).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Feedback Form */}
            <div className="card p-6">
              <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>Provide Feedback</h2>
              <form onSubmit={handleSubmitFeedback} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Select Application</label>
                  <select
                    data-testid="feedback-decision-select"
                    value={feedbackForm.decision_id}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, decision_id: e.target.value })}
                    className="input-field"
                    required
                  >
                    <option value="">-- Select an application --</option>
                    {decisions.map(d => (
                      <option key={d.id} value={d.id}>{d.position} - {d.department}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Feedback Type</label>
                  <select
                    data-testid="feedback-type-select"
                    value={feedbackForm.type}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, type: e.target.value })}
                    className="input-field"
                  >
                    <option value="FEEDBACK">General Feedback</option>
                    <option value="CLARIFICATION">Request Clarification</option>
                    <option value="APPEAL">Appeal Decision</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <textarea
                    data-testid="feedback-message-input"
                    value={feedbackForm.message}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                    className="input-field"
                    placeholder="Share your feedback or questions..."
                    required
                  />
                </div>

                <button
                  type="submit"
                  data-testid="submit-feedback-button"
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? 'Submitting...' : 'Submit Feedback'}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}