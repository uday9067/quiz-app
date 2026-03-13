import { motion } from 'framer-motion';

export default function WaitingRoom({ roomId, userName }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm"
      >
        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-4">
            <h2 className="text-xl font-bold text-white text-center">Waiting Room</h2>
          </div>

          {/* Content */}
          <div className="p-6">
            <div className="text-center mb-4">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-full mb-3">
                <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              
              <p className="text-gray-700 font-medium">Welcome, <span className="text-indigo-600">{userName}</span>!</p>
              <p className="text-xs text-gray-500 mt-1">Share this code with the host:</p>
              
              <div className="mt-3 p-3 bg-gray-100 rounded-lg">
                <p className="text-2xl font-mono font-bold text-indigo-600 tracking-widest">{roomId}</p>
              </div>
            </div>

            {/* Loading indicator */}
            <div className="flex flex-col items-center space-y-3">
              <div className="flex space-x-1.5">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [-3, 3, -3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    className="w-2 h-2 bg-indigo-500 rounded-full"
                  />
                ))}
              </div>
              <p className="text-xs text-gray-500">Waiting for host to start the quiz...</p>
            </div>

            {/* Player info */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center justify-center text-xs text-gray-500">
                <svg className="w-4 h-4 mr-1 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
                <span>Players in room: <span className="font-semibold text-indigo-600">1</span></span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}