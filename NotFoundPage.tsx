import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import MessageBubble from '../components/MessageBubble';
import LoadingSpinner from '../components/LoadingSpinner';

interface Message {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: number;
}

interface Participant {
  id: string;
  name: string;
  joinedAt: number;
}

export default function ChatRoomPage() {
  const { roomKey } = useParams<{ roomKey: string }>();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<Message[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [userId, setUserId] = useState('');
  const [userName, setUserName] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Load user info from session
  useEffect(() => {
    if (!roomKey) return;

    const userInfo = sessionStorage.getItem(`user_${roomKey}`);
    if (userInfo) {
      try {
        const parsed = JSON.parse(userInfo);
        setUserId(parsed.userId);
        setUserName(parsed.userName);
      } catch {
        navigate('/join');
      }
    } else {
      navigate('/join');
    }
  }, [roomKey, navigate]);

  // Fetch messages and participants
  useEffect(() => {
    if (!roomKey) return;

    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/message/get?roomKey=${roomKey}`);
        const data = await response.json();

        if (data.success) {
          setMessages(data.messages);
          setParticipants(data.participants);
          setError('');
        } else {
          setError(data.message || 'Room not found');
        }
      } catch (err) {
        setError('Failed to load messages');
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch
    fetchMessages();
    setLoading(false);

    // Poll for new messages every 2 seconds
    const interval = setInterval(fetchMessages, 2000);

    return () => clearInterval(interval);
  }, [roomKey]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!messageInput.trim() || !roomKey) return;

    setSending(true);

    try {
      const response = await fetch('/api/message/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roomKey: roomKey,
          userId: userId,
          userName: userName,
          content: messageInput.trim(),
        }),
      });

      const data = await response.json();

      if (data.success) {
        setMessageInput('');
        setMessages([...messages, data.message]);
      } else {
        setError(data.message || 'Failed to send message');
      }
    } catch (err) {
      setError('Network error');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error && messages.length === 0) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Room Error</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            to="/"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-lg transition-colors inline-block"
          >
            Back Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-indigo-900">Chat Room</h1>
            <p className="text-sm text-gray-600 font-mono">{roomKey}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">
              {participants.length} {participants.length === 1 ? 'participant' : 'participants'}
            </p>
            <div className="flex gap-2 mt-2">
              <Link
                to="/"
                className="text-indigo-600 hover:text-indigo-800 text-sm font-semibold"
              >
                Home
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex items-center justify-center">
            <div className="text-center">
              <p className="text-gray-500 text-lg mb-2">💬 No messages yet</p>
              <p className="text-gray-400">Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwn={msg.userId === userId}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Error Banner */}
      {error && (
        <div className="bg-red-50 border-t border-red-200 text-red-700 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="max-w-6xl mx-auto flex gap-3">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Type a message..."
            disabled={sending}
            className="flex-1 px-4 py-3 border-2 border-gray-300 rounded-full focus:outline-none focus:border-indigo-600 disabled:bg-gray-100"
          />
          <button
            type="submit"
            disabled={sending || !messageInput.trim()}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-bold px-6 py-3 rounded-full transition-colors flex items-center justify-center min-w-fit"
          >
            {sending ? <LoadingSpinner small /> : '📤'}
          </button>
        </form>
      </div>
    </div>
  );
}
