import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        <div className="mb-8">
          <h1 className="text-5xl md:text-6xl font-bold text-indigo-900 mb-4">
            JUBCHATHUB
          </h1>
          <p className="text-xl text-indigo-700 mb-8">
            Private Room-Based Chat • Ephemeral • Serverless
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6">How It Works</h2>
          <div className="space-y-4 text-left mb-8">
            <div className="flex items-start">
              <div className="flex-shrink-0 h-10 w-10 bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold mr-4">
                1
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Create a Room</h3>
                <p className="text-gray-600">Generate a unique room key and share it with someone</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 h-10 w-10 bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold mr-4">
                2
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Join a Room</h3>
                <p className="text-gray-600">Enter the room key to join an existing private chat</p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="flex-shrink-0 h-10 w-10 bg-indigo-500 text-white rounded-full flex items-center justify-center font-bold mr-4">
                3
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Start Chatting</h3>
                <p className="text-gray-600">Exchange messages in real-time with secure, ephemeral rooms</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/create"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-colors text-center"
            >
              Create Room
            </Link>
            <Link
              to="/join"
              className="bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-3 px-6 rounded-lg transition-colors text-center"
            >
              Join Room
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl mb-2">🔐</div>
            <h3 className="font-semibold text-gray-800 mb-2">Secure</h3>
            <p className="text-sm text-gray-600">Room key protected, no registration needed</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl mb-2">⏰</div>
            <h3 className="font-semibold text-gray-800 mb-2">Ephemeral</h3>
            <p className="text-sm text-gray-600">Rooms auto-expire after 24 hours</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <div className="text-3xl mb-2">⚡</div>
            <h3 className="font-semibold text-gray-800 mb-2">Serverless</h3>
            <p className="text-sm text-gray-600">Fast, scalable, production-ready</p>
          </div>
        </div>

        <Link to="/admin/login" className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold">
          Admin Portal →
        </Link>
      </div>
    </div>
  );
}
