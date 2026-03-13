import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HostPanel({
  roomId, // Add this line
  users,
  questions,
  settings,
  quizStarted,
  onAddQuestion,
  onUpdateSettings,
  onStartQuiz,
  onNextQuestion,
  onGetLeaderboard,
  leaderboard
}) {
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    options: ['', '', '', ''],
    correctAnswer: 0
  });
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTab, setActiveTab] = useState('questions');

  const handleAddQuestion = () => {
    if (!newQuestion.text.trim()) {
      alert('Please enter a question');
      return;
    }
    if (newQuestion.options.some(opt => !opt.trim())) {
      alert('Please fill all options');
      return;
    }
    onAddQuestion(newQuestion);
    setNewQuestion({
      text: '',
      options: ['', '', '', ''],
      correctAnswer: 0
    });
    setShowAddForm(false);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Stats Cards */}
<div className="grid grid-cols-3 gap-3 mb-4">
  <div className="bg-white rounded-lg shadow-sm p-3">
    <div className="text-xs text-gray-500">Players</div>
    <div className="text-xl font-bold text-indigo-600">{users.length}</div>
  </div>
  <div className="bg-white rounded-lg shadow-sm p-3">
    <div className="text-xs text-gray-500">Questions</div>
    <div className="text-xl font-bold text-indigo-600">{questions.length}</div>
  </div>
  <div className="bg-white rounded-lg shadow-sm p-3">
    <div className="text-xs text-gray-500">Room Code</div>
    <div className="text-sm font-mono font-bold text-indigo-600 truncate">
      {roomId || '------'} {/* This will now work */}
    </div>
  </div>
</div>
      {/* Main Content */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('questions')}
            className={`px-4 py-2 text-sm font-medium transition ${
              activeTab === 'questions' 
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Questions ({questions.length})
          </button>
          <button
            onClick={() => setActiveTab('players')}
            className={`px-4 py-2 text-sm font-medium transition ${
              activeTab === 'players' 
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Players ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-sm font-medium transition ${
              activeTab === 'settings' 
                ? 'text-indigo-600 border-b-2 border-indigo-600'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-4">
          <AnimatePresence mode="wait">
            {activeTab === 'questions' && (
              <motion.div
                key="questions"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                {/* Add Question Button */}
                {!quizStarted && (
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-sm text-gray-500 hover:border-indigo-500 hover:text-indigo-600 transition flex items-center justify-center space-x-1"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <span>{showAddForm ? 'Cancel' : 'Add Question'}</span>
                  </button>
                )}

                {/* Add Question Form */}
                <AnimatePresence>
                  {showAddForm && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-200 space-y-3">
                        <input
                          type="text"
                          placeholder="Enter your question"
                          value={newQuestion.text}
                          onChange={(e) => setNewQuestion({...newQuestion, text: e.target.value})}
                          className="w-full px-3 py-2 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                        />
                        
                        <div className="grid grid-cols-2 gap-2">
                          {newQuestion.options.map((opt, index) => (
                            <input
                              key={index}
                              type="text"
                              placeholder={`Option ${index + 1}`}
                              value={opt}
                              onChange={(e) => {
                                const options = [...newQuestion.options];
                                options[index] = e.target.value;
                                setNewQuestion({...newQuestion, options});
                              }}
                              className={`px-3 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none ${
                                newQuestion.correctAnswer === index ? 'border-green-500 bg-green-50' : 'border-indigo-200'
                              }`}
                            />
                          ))}
                        </div>

                        <div className="flex items-center space-x-2">
                          <span className="text-xs text-gray-600">Correct answer:</span>
                          <select
                            value={newQuestion.correctAnswer}
                            onChange={(e) => setNewQuestion({...newQuestion, correctAnswer: parseInt(e.target.value)})}
                            className="px-3 py-1.5 text-sm border border-indigo-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                          >
                            {newQuestion.options.map((_, index) => (
                              <option key={index} value={index}>Option {index + 1}</option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={handleAddQuestion}
                          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-2 rounded-lg text-sm font-medium hover:shadow-md transition"
                        >
                          Save Question
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Questions List */}
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {questions.length === 0 ? (
                    <div className="text-center py-6 text-gray-400 text-sm">
                      <svg className="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p>No questions yet</p>
                    </div>
                  ) : (
                    questions.map((q, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg border-l-3 border-indigo-500">
                        <p className="text-sm font-medium mb-1">
                          <span className="text-indigo-600">Q{index + 1}:</span> {q.text}
                        </p>
                        <div className="grid grid-cols-2 gap-1 text-xs">
                          {q.options.map((opt, optIndex) => (
                            <div key={optIndex} className={`p-1.5 rounded ${
                              q.correctAnswer === optIndex ? 'bg-green-100 text-green-800' : 'bg-white'
                            }`}>
                              {String.fromCharCode(65 + optIndex)}. {opt}
                              {q.correctAnswer === optIndex && (
                                <svg className="w-3 h-3 inline ml-1 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'players' && (
              <motion.div
                key="players"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {users.length === 0 ? (
                    <div className="text-center py-6 text-gray-400 text-sm">
                      <svg className="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                      <p>No players joined yet</p>
                    </div>
                  ) : (
                    users.map((user, index) => (
                      <div key={user.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 text-xs font-bold">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm">{user.name}</span>
                        </div>
                        <span className="text-xs font-semibold text-green-600">{user.score}</span>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === 'settings' && (
              <motion.div
                key="settings"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Show Top Players</label>
                  <select
                    value={settings.topPlayers}
                    onChange={(e) => onUpdateSettings({...settings, topPlayers: parseInt(e.target.value)})}
                    disabled={quizStarted}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:opacity-50"
                  >
                    <option value={10}>Top 10</option>
                    <option value={20}>Top 20</option>
                    <option value={30}>Top 30</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Timer per question (seconds)</label>
                  <input
                    type="number"
                    value={settings.questionTimer}
                    onChange={(e) => onUpdateSettings({...settings, questionTimer: parseInt(e.target.value)})}
                    min="10"
                    max="120"
                    disabled={quizStarted}
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:opacity-50"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Control Buttons */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 space-y-2">
          {!quizStarted ? (
            <button
              onClick={onStartQuiz}
              disabled={questions.length === 0}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-2.5 rounded-lg text-sm font-medium hover:shadow-md transition disabled:opacity-50"
            >
              Start Quiz
            </button>
          ) : (
            <button
              onClick={onNextQuestion}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2.5 rounded-lg text-sm font-medium hover:shadow-md transition"
            >
              Next Question
            </button>
          )}
          
          <button
            onClick={onGetLeaderboard}
            className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white py-2 rounded-lg text-sm font-medium hover:shadow-md transition"
          >
            Show Leaderboard
          </button>
        </div>

        {/* Leaderboard Preview */}
        {leaderboard.length > 0 && (
          <div className="p-4 bg-yellow-50 border-t border-yellow-200">
            <h3 className="text-xs font-semibold text-yellow-800 mb-2">🏆 Current Leaderboard</h3>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {leaderboard.slice(0, 5).map((user, index) => (
                <div key={user.id} className="flex justify-between text-xs">
                  <span>
                    <span className="font-mono mr-2 text-yellow-600">{index + 1}.</span>
                    {user.name}
                  </span>
                  <span className="font-semibold">{user.score}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}