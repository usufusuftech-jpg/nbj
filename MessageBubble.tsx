import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useState, createContext, useContext } from 'react';
import HomePage from './pages/HomePage';
import CreateRoomPage from './pages/CreateRoomPage';
import JoinRoomPage from './pages/JoinRoomPage';
import ChatRoomPage from './pages/ChatRoomPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';

interface AdminContextType {
  sessionId: string | null;
  setSessionId: (id: string | null) => void;
  logout: () => void;
}

export const AdminContext = createContext<AdminContextType | null>(null);

export function useAdminContext() {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdminContext must be used within AdminProvider');
  }
  return context;
}

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(
    localStorage.getItem('adminSessionId')
  );

  const handleSetSessionId = (id: string | null) => {
    if (id) {
      localStorage.setItem('adminSessionId', id);
      setSessionId(id);
    } else {
      localStorage.removeItem('adminSessionId');
      setSessionId(null);
    }
  };

  const handleLogout = () => {
    handleSetSessionId(null);
  };

  return (
    <AdminContext.Provider
      value={{
        sessionId,
        setSessionId: handleSetSessionId,
        logout: handleLogout,
      }}
    >
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/create" element={<CreateRoomPage />} />
          <Route path="/join" element={<JoinRoomPage />} />
          <Route path="/chat/:roomKey" element={<ChatRoomPage />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              sessionId ? <AdminDashboardPage /> : <Navigate to="/admin/login" replace />
            }
          />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AdminContext.Provider>
  );
}
