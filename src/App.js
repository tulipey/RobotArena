import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Web3Provider, useWeb3 } from './contracts/Web3Context';
import LandingPage from './pages/LandingPage';
import RobotPage from './pages/RobotPage';
import CombatPage from './pages/CombatPage';
import MarketplacePage from './pages/MarketplacePage';
import AdminPage from './pages/AdminPage';
import './App.css';

/* Protected route wrapper */
function ProtectedRoute({ children }) {
  const { account } = useWeb3();
  if (!account) return <Navigate to="/" replace />;
  return children;
}

function App() {
  return (
    <Web3Provider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/robot" element={<ProtectedRoute><RobotPage /></ProtectedRoute>} />
          <Route path="/combat" element={<ProtectedRoute><CombatPage /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><MarketplacePage /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute><AdminPage /></ProtectedRoute>} />
        </Routes>
      </Router>
    </Web3Provider>
  );
}

export default App;
