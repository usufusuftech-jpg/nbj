import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

export default function JoinRoomPage() {
  const navigate = useNavigate();
  const [roomKey, setRoomKey] = useState('');
  const [userName, setUserName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoinRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!roomKey.trim()) {
      setError('Please enter a room key');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/room/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomKey: roomKey.toUpperCase().trim(),
          userName: userName.trim() || 'Anonymous',
        }),
      });

      const data = await response.json();

      if (data.success) {
        sessionStorage.setItem(`user_${data.roomKey}`, JSON.stringify({
          userId: data.userId,
          userName: userName.trim() || 'Anonymous',
        }));
        navigate(`/chat/${data.roomKey}`);
      } else {
        setError(data.message || 'Failed to join room');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold mb-6 block">
          ← Back Home
        </Link>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-indigo-900 mb-6 text-center">Join Room</h1>

          <form onSubmit={handleJoinRoom} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Room Key</label>
              <input
                type="text"
                value={roomKey}
                onChange={(e) => setRoomKey(e.target.value.toUpperCase())}
                placeholder="XXXX-XXXX-XXXX"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-indigo-600 font-mono text-lg tracking-widest"
                disabled={loading}
              />
              <p className="text-gray-500 text-xs mt-1">Ask the room creator for the key</p>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-2">Your Name (Optional)</label>
              <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-indigo-600"
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center"
            >
              {loading ? <LoadingSpinner /> : 'Join Room'}
            </button>
          </form>

          <p className="text-center text-gray-600 text-sm mt-6">
            Don't have a room key?{' '}
            <Link to="/create" className="text-indigo-600 hover:text-indigo-800 font-semibold">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
