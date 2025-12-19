import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import CandidateLayout from '../components/CandidateLayout';
import { API } from '../App';

export default function CandidateFeedback() {
  const { email } = useParams();
  const [searchParams] = useSearchParams();
  const preselectedDecisionId = searchParams.get('decision');
  
  const [decisions, setDecisions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  
  const [form, setForm] = useState({
    decision_id: preselectedDecisionId || '',
    feedback_type: 'FEEDBACK',
    message: ''
  });

  useEffect(() => {
    const loadDecisions = async () => {
      try {
        const res = await axios.get(`${API}/candidate/status/${email}`);
        setDecisions(res.data);
        if (preselectedDecisionId) {
          setForm(f => ({ ...f, decision_id: preselectedDecisionId }));
        }
      } catch (err) {
        console.error('Error loading decisions:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDecisions();
  }, [email, preselectedDecisionId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!form.decision_id) {
      alert('Please select an application');
      return;
    }
    
    if (!form.message.trim()) {
      alert('Please enter your message');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(`${API}/feedback`, {
        candidate_email: email,
        decision_id: form.decision_id,
        message: form.message,
        feedback_type: form.feedback_type
      });
      setSubmitted(true);
    } catch (err) {
      alert('Error submitting feedback: ' + (err.response?.data?.detail || 'Unknown error'));
    } finally {
      setSubmitting(false);
    }
  };

  const selectedDecision = decisions.find(d => d.id === form.decision_id);

  if (loading) {
    return (
      <CandidateLayout email={email}>
        <div className="text-center py-12">Loading...</div>
      </CandidateLayout>
    );
  }

  return (
    <CandidateLayout email={email}>
      <div data-testid="candidate-feedback-page">
        {submitted ? (
          /* Success State */
          <div className="max-w-2xl mx-auto">
            <div className="card p-12 text-center" data-testid="feedback-success">
              <div className="text-green-500 mb-4">
                <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Manrope' }}>
                Feedback Submitted
              </h2>
              <p className="text-slate-600 mb-6">
                Thank you for your feedback. Our team will review it and respond within 5 business days if needed.
              </p>
              <div className="flex justify-center space-x-4">
                <Link to={`/candidate/${email}`} className="btn-primary">
                  View My Applications
                </Link>
                <button 
                  onClick={() => {
                    setSubmitted(false);
                    setForm({ decision_id: '', feedback_type: 'FEEDBACK', message: '' });
                  }}
                  className="btn-secondary"
                >
                  Submit Another
                </button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="mb-8">
              <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>
                Submit Feedback
              </h1>
              <p className="text-slate-600">
                Share your thoughts, request clarification, or appeal a decision
              </p>
            </div>

            {decisions.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-slate-600 mb-4">No applications found for {email}</p>
                <Link to="/candidate-portal" className="btn-secondary">
                  Try Different Email
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form */}
                <div className="lg:col-span-2">
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Select Application */}
                    <div className="card p-6">
                      <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>
                        1. Select Application
                      </h2>
                      <div className="space-y-3">
                        {decisions.map(decision => (
                          <label
                            key={decision.id}
                            className={`block p-4 border-2 rounded cursor-pointer transition-all ${
                              form.decision_id === decision.id
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="decision"
                              value={decision.id}
                              checked={form.decision_id === decision.id}
                              onChange={(e) => setForm({ ...form, decision_id: e.target.value })}
                              className="sr-only"
                            />
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">{decision.position}</div>
                                <div className="text-sm text-slate-600">{decision.department}</div>
                              </div>
                              <span className={`badge ${
                                decision.status === 'AUTHORIZED' ? 'badge-low' :
                                decision.status === 'REJECTED' ? 'badge-high' :
                                'badge-medium'
                              }`}>
                                {decision.status}
                              </span>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Feedback Type */}
                    <div className="card p-6">
                      <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>
                        2. Feedback Type
                      </h2>
                      <div className="grid grid-cols-3 gap-3">
                        {[
                          { value: 'FEEDBACK', label: 'General Feedback', badge: 'badge-low' },
                          { value: 'CLARIFICATION', label: 'Request Clarification', badge: 'badge-medium' },
                          { value: 'APPEAL', label: 'Appeal Decision', badge: 'badge-high' }
                        ].map(type => (
                          <label
                            key={type.value}
                            className={`block p-4 border-2 rounded cursor-pointer text-center transition-all ${
                              form.feedback_type === type.value
                                ? 'border-blue-500 bg-blue-50'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="radio"
                              name="feedback_type"
                              value={type.value}
                              checked={form.feedback_type === type.value}
                              onChange={(e) => setForm({ ...form, feedback_type: e.target.value })}
                              className="sr-only"
                            />
                            <span className={`badge ${type.badge} mb-2`}>{type.value}</span>
                            <div className="text-sm font-medium mt-2">{type.label}</div>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Message */}
                    <div className="card p-6">
                      <h2 className="text-xl font-bold mb-4" style={{ fontFamily: 'Manrope' }}>
                        3. Your Message
                      </h2>
                      
                      {selectedDecision && (
                        <div className="bg-slate-50 p-4 rounded mb-4">
                          <div className="text-sm text-slate-600 mb-1">Regarding:</div>
                          <div className="font-medium">
                            {selectedDecision.position} - {selectedDecision.department}
                          </div>
                        </div>
                      )}

                      <textarea
                        data-testid="feedback-message"
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="input-field min-h-[150px]"
                        placeholder={
                          form.feedback_type === 'APPEAL' 
                            ? "Please explain why you believe this decision should be reconsidered..."
                            : form.feedback_type === 'CLARIFICATION'
                            ? "What would you like to know more about?"
                            : "Share your thoughts about the application process..."
                        }
                        required
                      />
                    </div>

                    {/* Submit */}
                    <div className="flex items-center justify-end space-x-4">
                      <Link to={`/candidate/${email}`} className="btn-secondary">
                        Cancel
                      </Link>
                      <button
                        type="submit"
                        data-testid="submit-feedback"
                        disabled={submitting || !form.decision_id || !form.message.trim()}
                        className="btn-primary"
                      >
                        {submitting ? 'Submitting...' : 'Submit Feedback'}
                      </button>
                    </div>
                  </form>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                  <div className="card p-6">
                    <h3 className="font-bold mb-3" style={{ fontFamily: 'Manrope' }}>
                      What happens next?
                    </h3>
                    <ul className="space-y-3 text-sm text-slate-600">
                      <li className="flex items-start space-x-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        <span>Your feedback is sent to our HR team</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        <span>A human reviewer will assess your message</span>
                      </li>
                      <li className="flex items-start space-x-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        <span>We aim to respond within 5 business days</span>
                      </li>
                    </ul>
                  </div>

                  <div className="card p-6 bg-slate-50">
                    <h3 className="font-bold mb-3" style={{ fontFamily: 'Manrope' }}>
                      Our Commitment
                    </h3>
                    <p className="text-sm text-slate-600">
                      Every decision is reviewed and authorized by a human. We're committed to fair, transparent, and ethical hiring practices.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </CandidateLayout>
  );
}
