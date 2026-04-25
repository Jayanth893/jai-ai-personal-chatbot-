import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Chat from './pages/Chat';
import History from './pages/History';
import Advice from './pages/Advice';
import Profile from './pages/Profile';
import Account from './pages/Account';
import Login from './pages/Login';

import { ChatProvider } from './context/ChatContext';
import { UserProvider, useUser } from './context/UserContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useUser();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

function App() {
  return (
    <UserProvider>
      <ChatProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route 
              path="/" 
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="chat" element={<Chat />} />
              <Route path="history" element={<History />} />
              <Route path="advice" element={<Advice />} />
              <Route path="profile" element={<Profile />} />
              <Route path="account" element={<Account />} />
            </Route>
          </Routes>
        </Router>
      </ChatProvider>
    </UserProvider>
  );
}

export default App;
