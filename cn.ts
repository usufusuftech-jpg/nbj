import { useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';

export default function CreateRoomPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [roomKey, setRoomKey] = useState('');

  const handleCreateRoom = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/room/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      const data = await response.json();

      if (data.success) {
        setRoomKey(data.roomKey);
      } else {
        setError(data.message || 'Failed to create room');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyKey = () => {
    navigator.clipboard.writeText(roomKey);
    alert('Room key copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Link to="/" className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold mb-6 block">
          ← Back Home
        </Link>

        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-indigo-900 mb-6 text-center">Create Room</h1>

          {!roomKey ? (
            <div>
              <p className="text-gray-600 text-center mb-6">
                Create a new private chat room and share the key with someone
              </p>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                  {error}
                </div>
              )}

              <button
                onClick={handleCreateRoom}
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold py-3 rounded-lg transition-colors flex items-center justify-center"
              >
                {loading ? <LoadingSpinner /> : 'Create Room'}
              </button>
            </div>
          ) : (
            <div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-green-700 text-center font-semibold mb-2">Room Created!</p>
                <p className="text-gray-600 text-center text-sm mb-4">
                  Share this key with the person you want to chat with:
                </p>

                <div className="bg-white border-2 border-green-300 rounded-lg p-4 text-center mb-4">
                  <p className="text-2xl font-mono font-bold text-indigo-900">{roomKey}</p>
                </div>

                <button
                  onClick={handleCopyKey}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 rounded-lg transition-colors text-sm"
                >
                  Copy Room Key
                </button>
              </div>

              <Link
                to={`/chat/${roomKey}`}
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-lg transition-colors text-center block"
              >
                Enter Chat Room
              </Link>

              <button
                onClick={() => {
                  setRoomKey('');
                  setError('');
                }}
                className="w-full mt-4 border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50 font-bold py-2 rounded-lg transition-colors"
              >
                Create Another Room
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
