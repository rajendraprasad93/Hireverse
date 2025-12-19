import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Login from './pages/Login';
import HRDashboard from './pages/HRDashboard';
import MyQueue from './pages/MyQueue';
import DecisionDetail from './pages/DecisionDetail';
import MyDecisions from './pages/MyDecisions';
import TeamDecisions from './pages/TeamDecisions';
import AuditLog from './pages/AuditLog';
import CandidateLanding from './pages/CandidateLanding';
import CandidateStatus from './pages/CandidateStatus';
import CandidateFeedback from './pages/CandidateFeedback';
import '@/App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Axios interceptor for auth
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.get(`${API}/auth/me`)
        .then(res => {
          setUser(res.data);
          setLoading(false);
        })
        .catch(() => {
          localStorage.removeItem('token');
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = (token, userData) => {
    localStorage.setItem('token', token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
          
          {/* Candidate Routes (Public) */}
          <Route path="/candidate-portal" element={<CandidateLanding />} />
          <Route path="/candidate/:email" element={<CandidateStatus />} />
          <Route path="/candidate/:email/feedback" element={<CandidateFeedback />} />
          
          {/* Protected HR Routes */}
          <Route path="/" element={user ? <HRDashboard /> : <Navigate to="/login" />} />
          <Route path="/queue" element={user ? <MyQueue /> : <Navigate to="/login" />} />
          <Route path="/decision/:id" element={user ? <DecisionDetail /> : <Navigate to="/login" />} />
          <Route path="/my-decisions" element={user ? <MyDecisions /> : <Navigate to="/login" />} />
          
          {/* Admin Only Routes */}
          <Route path="/team-decisions" element={user?.role === 'ADMIN' ? <TeamDecisions /> : <Navigate to="/" />} />
          <Route path="/audit" element={user?.role === 'ADMIN' ? <AuditLog /> : <Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </AuthContext.Provider>
  );
}

export default App;
export { API };
