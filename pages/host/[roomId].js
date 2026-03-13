import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSocket } from '../../lib/socket';
import HostPanel from '../../components/HostPanel';

export default function HostRoom() {
  const router = useRouter();
  const { roomId, hostName } = router.query;
  const socket = useSocket();
  
  const [users, setUsers] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [quizStarted, setQuizStarted] = useState(false);
  const [settings, setSettings] = useState({
    topPlayers: 10,
    questionTimer: 30
  });
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    if (!socket || !roomId || !hostName) return;

    // Create room
    socket.emit('host-create-room', { roomId, hostName });

    // Listen for user joined
    socket.on('user-joined', ({ userId, userName, totalUsers }) => {
      setUsers(prev => [...prev, { id: userId, name: userName, score: 0 }]);
    });

    // Listen for user left
    socket.on('user-left', ({ userId, totalUsers }) => {
      setUsers(prev => prev.filter(u => u.id !== userId));
    });

    // Listen for score updates
    socket.on('score-updated', ({ userId, userName, score }) => {
      setUsers(prev => prev.map(u => 
        u.id === userId ? { ...u, score } : u
      ));
    });

    // Listen for leaderboard updates
    socket.on('leaderboard-update', ({ leaderboard }) => {
      setLeaderboard(leaderboard);
    });

    return () => {
      socket.off('user-joined');
      socket.off('user-left');
      socket.off('score-updated');
      socket.off('leaderboard-update');
    };
  }, [socket, roomId, hostName]);

  const addQuestion = (question) => {
    const newQuestions = [...questions, question];
    setQuestions(newQuestions);
    socket.emit('host-add-questions', { roomId, questions: newQuestions });
  };

  const updateSettings = (newSettings) => {
    setSettings(newSettings);
    socket.emit('host-update-settings', { roomId, settings: newSettings });
  };

  const startQuiz = () => {
    if (questions.length === 0) {
      alert('Please add at least one question');
      return;
    }
    setQuizStarted(true);
    socket.emit('host-start-quiz', { roomId });
  };

  const nextQuestion = () => {
    socket.emit('host-next-question', { roomId });
  };

  const getLeaderboard = () => {
    socket.emit('get-leaderboard', { roomId });
  };

  return (
  <div className="min-h-screen bg-gray-100 p-4">
    <div className="max-w-6xl mx-auto">
      <div className="bg-white rounded-lg shadow p-6 mb-4">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Host Panel</h1>
          <div className="text-right">
            <p className="text-sm text-gray-600">Room Code</p>
            <p className="text-3xl font-mono font-bold">{roomId}</p>
          </div>
        </div>
      </div>

      <HostPanel
        roomId={roomId} // Make sure this line exists
        users={users}
        questions={questions}
        settings={settings}
        quizStarted={quizStarted}
        onAddQuestion={addQuestion}
        onUpdateSettings={updateSettings}
        onStartQuiz={startQuiz}
        onNextQuestion={nextQuestion}
        onGetLeaderboard={getLeaderboard}
        leaderboard={leaderboard}
      />
    </div>
  </div>
);
}