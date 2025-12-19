import { useState, useEffect } from 'react';
import axios from 'axios';
import Layout from '../components/Layout';
import { API } from '../App';

export default function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    try {
      const res = await axios.get(`${API}/audit-logs`);
      setLogs(res.data);
    } catch (err) {
      console.error('Error loading audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">Loading audit logs...</div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div data-testid="audit-log-page">
        <div className="mb-6">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: 'Manrope' }}>Audit Log</h1>
          <p className="text-slate-600">Complete trace of all decision-related actions</p>
        </div>

        <div className="card p-6">
          {logs.length === 0 ? (
            <p className="text-center text-slate-600 py-8" data-testid="no-logs-message">No audit logs found.</p>
          ) : (
            <div className="space-y-3">
              {logs.map(log => (
                <div
                  key={log.id}
                  data-testid={`audit-log-${log.id}`}
                  className="p-4 border border-slate-200 rounded hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <span className="badge badge-ai text-xs">{log.action}</span>
                      <span className="font-medium text-slate-900">{log.user_name}</span>
                      <span className="text-xs text-slate-500">({log.user_role})</span>
                    </div>
                    <span className="text-xs mono text-slate-600">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-sm text-slate-700">{log.details}</div>
                  {log.decision_id && (
                    <div className="text-xs text-slate-500 mt-1 mono">
                      Decision ID: {log.decision_id}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}