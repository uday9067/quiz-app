import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useSocket } from '../../lib/socket';
import UserQuiz from '../../components/UserQuiz';
import WaitingRoom from '../../components/WaitingRoom';

export default function JoinRoom() {
  const router = useRouter();
  const { roomId, userName } = router.query;
  const socket = useSocket();

  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [totalQuestions, setTotalQuestions] = useState(0);
  const [timer, setTimer] = useState(30);
  const [score, setScore] = useState(0);
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!socket || !roomId || !userName) return;

    // Join room
    socket.emit('user-join-room', { roomId, userName });

    // Room joined successfully
    socket.on('room-joined', ({ quizStarted, totalQuestions, settings }) => {
      setQuizStarted(quizStarted);
      setTotalQuestions(totalQuestions);
      setTimer(settings.questionTimer);
    });

    // Quiz started
    socket.on('quiz-started', ({ question, totalQuestions, timer }) => {
      setQuizStarted(true);
      setCurrentQuestion(question);
      setTotalQuestions(totalQuestions);
      setTimer(timer);
      setQuestionIndex(0);
    });

    // Next question
    socket.on('next-question', ({ question, questionIndex, timer }) => {
      setCurrentQuestion(question);
      setQuestionIndex(questionIndex);
      setTimer(timer);
    });

    // Quiz completed
    socket.on('quiz-completed', ({ leaderboard }) => {
      setQuizCompleted(true);
      setLeaderboard(leaderboard);
    });

    // Error
    socket.on('error', (message) => {
      setError(message);
    });

    // Host disconnected
    socket.on('host-disconnected', () => {
      setError('Host has disconnected');
    });

    return () => {
      socket.off('room-joined');
      socket.off('quiz-started');
      socket.off('next-question');
      socket.off('quiz-completed');
      socket.off('error');
      socket.off('host-disconnected');
    };
  }, [socket, roomId, userName]);

  const submitAnswer = (answer, timeLeft) => {
    if (!socket || !currentQuestion) return;
    
    socket.emit('user-submit-answer', {
      roomId,
      questionIndex,
      answer,
      timeLeft
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 mb-4">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (quizCompleted) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center mb-6">Quiz Completed!</h2>
          <h3 className="text-xl font-semibold mb-4">Final Leaderboard</h3>
          <div className="space-y-2">
            {leaderboard.map((user, index) => (
              <div
                key={user.id}
                className="flex justify-between items-center p-2 bg-gray-50 rounded"
              >
                <span className="font-medium">
                  {index + 1}. {user.name}
                </span>
                <span className="font-bold text-blue-600">{user.score}</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => router.push('/')}
            className="w-full mt-6 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return <WaitingRoom roomId={roomId} userName={userName} />;
  }

  return (
    <UserQuiz
      question={currentQuestion}
      questionIndex={questionIndex}
      totalQuestions={totalQuestions}
      timer={timer}
      onSubmit={submitAnswer}
    />
  );
}