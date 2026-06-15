import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAdminContext } from '../App';
import LoadingSpinner from '../components/LoadingSpinner';

interface AdminRoom {
  key: string;
  createdAt: number;
  participantCount: number;
  messageCount: number;
  expiresIn: number;
}

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { sessionId, logout } = useAdminContext();
  const [rooms, setRooms] = useState<AdminRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionInProgress, setActionInProgress] = useState(false);

  useEffect(() => {
    const fetchRooms = async () => {
      if (!sessionId) {
        navigate('/admin/login');
        return;
      }

      try {
        const response = await fetch(`/api/admin/rooms?sessionId=${sessionId}`);
        const data = await response.json();

        if (data.success) {
          setRooms(data.rooms);
          setError('');
        } else {
          setError(data.message || 'Failed to load rooms');
          if (response.status === 401) {
            logout();
            navigate('/admin/login');
          }
        }
      } catch (err) {
        setError('Failed to load rooms');
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
    const interval = setInterval(fetchRooms, 5000);

    return () => clearInterval(interval);
  }, [sessionId, navigate, logout]);

  const handleDeleteRoom = async (roomKey: string) => {
    if (!window.confirm(`Delete room ${roomKey}?`)) return;

    setActionInProgress(true);

    try {
      const response = await fetch('/api/admin/room', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, roomKey }),
      });

      const data = await response.json();

      if (data.success) {
        setRooms(rooms.filter((r) => r.key !== roomKey));
      } else {
        alert(data.message || 'Failed to delete room');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleBanRoom = async (roomKey: string) => {
    if (!window.confirm(`Ban room ${roomKey}? It will be permanently blocked.`)) return;

    setActionInProgress(true);

    try {
      const response = await fetch('/api/admin/ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, roomKey }),
      });

      const data = await response.json();

      if (data.success) {
        setRooms(rooms.filter((r) => r.key !== roomKey));
      } else {
        alert(data.message || 'Failed to ban room');
      }
    } catch (err) {
      alert('Network error');
    } finally {
      setActionInProgress(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    if (minutes > 0) return `${minutes}m`;
    return 'expired';
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-indigo-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">System Status & Room Management</p>
          </div>
          <div className="space-y-2 text-right">
            <button
              onClick={handleLogout}
              className="block w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg transition-colors"
            >
              Logout
            </button>
            <Link to="/" className="block text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
              Home
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Active Rooms</p>
            <p className="text-4xl font-bold text-indigo-600">{rooms.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Participants</p>
            <p className="text-4xl font-bold text-green-600">
              {rooms.reduce((sum, room) => sum + room.participantCount, 0)}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <p className="text-gray-600 text-sm font-semibold mb-2">Total Messages</p>
            <p className="text-4xl font-bold text-blue-600">
              {rooms.reduce((sum, room) => sum + room.messageCount, 0)}
            </p>
          </div>
        </div>

        {/* Rooms Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-800">Active Rooms</h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center p-12">
              <LoadingSpinner />
            </div>
          ) : error && rooms.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 mb-4">{error}</p>
            </div>
          ) : rooms.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-500">No active rooms</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">
                      Room Key
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">
                      Participants
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">
                      Messages
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-bold text-gray-700">
                      Expires In
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-bold text-gray-700">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rooms.map((room) => (
                    <tr key={room.key} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-indigo-600">{room.key}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold">
                          {room.participantCount}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-700 font-semibold">{room.messageCount}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            room.expiresIn < 60000
                              ? 'bg-red-100 text-red-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {formatTime(room.expiresIn)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <button
                          onClick={() => handleDeleteRoom(room.key)}
                          disabled={actionInProgress}
                          className="text-red-600 hover:text-red-800 font-semibold text-sm disabled:text-gray-400"
                        >
                          Delete
                        </button>
                        <button
                          onClick={() => handleBanRoom(room.key)}
                          disabled={actionInProgress}
                          className="text-orange-600 hover:text-orange-800 font-semibold text-sm disabled:text-gray-400"
                        >
                          Ban
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* System Info */}
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">System Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-600">Room Lifetime</p>
              <p className="font-semibold text-gray-800">24 hours</p>
            </div>
            <div>
              <p className="text-gray-600">Auto Cleanup</p>
              <p className="font-semibold text-gray-800">Every Request</p>
            </div>
            <div>
              <p className="text-gray-600">Storage Type</p>
              <p className="font-semibold text-gray-800">In-Memory Runtime</p>
            </div>
            <div>
              <p className="text-gray-600">Max Users Per Room</p>
              <p className="font-semibold text-gray-800">2</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
