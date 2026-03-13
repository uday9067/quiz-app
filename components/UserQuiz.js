import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function UserQuiz({
  question,
  questionIndex,
  totalQuestions,
  timer: initialTimer,
  onSubmit
}) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [timeLeft, setTimeLeft] = useState(initialTimer);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    setTimeLeft(initialTimer);
    setSelectedOption(null);
    setAnswered(false);
  }, [question, initialTimer]);

  useEffect(() => {
    if (timeLeft > 0 && !answered) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && !answered) {
      handleSubmit(null);
    }
  }, [timeLeft, answered]);

  const handleSubmit = (answer) => {
    if (answered) return;
    setAnswered(true);
    onSubmit(answer, timeLeft);
  };

  const progress = ((questionIndex) / totalQuestions) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Header with progress */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3">
            <div className="flex justify-between items-center text-xs text-white/80 mb-2">
              <span>Question {questionIndex + 1} of {totalQuestions}</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                className="h-full bg-white rounded-full"
              />
            </div>
          </div>

          {/* Timer */}
          <div className="px-5 py-3 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
            <span className="text-xs text-gray-600">Time remaining</span>
            <div className="flex items-center space-x-2">
              <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div 
                  animate={{ width: `${(timeLeft / initialTimer) * 100}%` }}
                  className={`h-full ${timeLeft < 10 ? 'bg-red-500' : 'bg-green-500'}`}
                />
              </div>
              <span className={`text-sm font-mono font-bold ${timeLeft < 10 ? 'text-red-500' : 'text-green-600'}`}>
                {timeLeft}s
              </span>
            </div>
          </div>

          {/* Question */}
          <div className="p-5">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">
              {question.text}
            </h2>

            {/* Options */}
            <div className="space-y-2">
              {question.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => !answered && setSelectedOption(index)}
                  className={`w-full p-3 text-left text-sm rounded-lg border transition ${
                    selectedOption === index
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:border-indigo-300 hover:bg-gray-50'
                  } ${answered ? 'opacity-50 cursor-not-allowed' : ''}`}
                  disabled={answered}
                >
                  <span className="inline-block w-5 h-5 rounded-full bg-gray-200 text-center text-xs leading-5 mr-2 font-medium">
                    {String.fromCharCode(65 + index)}
                  </span>
                  {option}
                </button>
              ))}
            </div>

            {/* Submit button */}
            <button
              onClick={() => handleSubmit(selectedOption)}
              disabled={answered || selectedOption === null}
              className={`w-full mt-4 py-2.5 rounded-lg text-sm font-medium transition ${
                answered || selectedOption === null
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-md'
              }`}
            >
              {answered ? 'Answer Submitted' : 'Submit Answer'}
            </button>
          </div>

          {/* Feedback toast */}
          <AnimatePresence>
            {answered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-4 py-2 rounded-lg text-xs shadow-lg"
              >
                ✓ Answer recorded
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}