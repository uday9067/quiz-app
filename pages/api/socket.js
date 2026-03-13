import { Server } from 'socket.io';

const rooms = new Map();

const SocketHandler = (req, res) => {
  // Important for Vercel - check if socket server is already running
  if (res.socket.server.io) {
    console.log('Socket already running');
    res.end();
    return;
  }

  console.log('Setting up socket.io');
  
  // Configure socket.io for Vercel
  const io = new Server(res.socket.server, {
    path: '/api/socket',
    addTrailingSlash: false,
    cors: {
      origin: '*',
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling']
  });
  
  res.socket.server.io = io;

  // Socket event handlers
  io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    // ============ HOST EVENTS ============

    // Host creates a room
    socket.on('host-create-room', ({ roomId, hostName }) => {
      socket.join(roomId);
      rooms.set(roomId, {
        host: socket.id,
        hostName,
        users: new Map(),
        questions: [],
        currentQuestion: -1,
        quizStarted: false,
        timer: 30,
        settings: {
          topPlayers: 10,
          questionTimer: 30
        }
      });
      
      socket.emit('room-created', { roomId });
      console.log(`Room ${roomId} created by ${hostName}`);
    });

    // Host adds questions
    socket.on('host-add-questions', ({ roomId, questions }) => {
      const room = rooms.get(roomId);
      if (room && room.host === socket.id) {
        room.questions = questions;
        io.to(roomId).emit('questions-updated', { count: questions.length });
        console.log(`Questions added to room ${roomId}: ${questions.length} questions`);
      }
    });

    // Host updates settings
    socket.on('host-update-settings', ({ roomId, settings }) => {
      const room = rooms.get(roomId);
      if (room && room.host === socket.id) {
        room.settings = { ...room.settings, ...settings };
        io.to(roomId).emit('settings-updated', room.settings);
        console.log(`Settings updated for room ${roomId}`);
      }
    });

    // Host starts quiz
    socket.on('host-start-quiz', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (room && room.host === socket.id) {
        room.quizStarted = true;
        room.currentQuestion = 0;
        
        // Send first question to all users
        io.to(roomId).emit('quiz-started', {
          question: room.questions[0],
          totalQuestions: room.questions.length,
          timer: room.settings.questionTimer
        });
        
        console.log(`Quiz started in room ${roomId}`);
      }
    });

    // Host moves to next question
    socket.on('host-next-question', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (room && room.host === socket.id) {
        room.currentQuestion++;
        
        if (room.currentQuestion < room.questions.length) {
          io.to(roomId).emit('next-question', {
            question: room.questions[room.currentQuestion],
            questionIndex: room.currentQuestion,
            timer: room.settings.questionTimer
          });
          console.log(`Moving to question ${room.currentQuestion + 1} in room ${roomId}`);
        } else {
          // Quiz completed - calculate final leaderboard
          const leaderboard = Array.from(room.users.values())
            .sort((a, b) => {
              if (a.score !== b.score) return b.score - a.score;
              return (a.completedAt || Infinity) - (b.completedAt || Infinity);
            })
            .slice(0, room.settings.topPlayers);

          io.to(roomId).emit('quiz-completed', { leaderboard });
          console.log(`Quiz completed in room ${roomId}`);
        }
      }
    });

    // ============ USER EVENTS ============

    // User joins room
    socket.on('user-join-room', ({ roomId, userName }) => {
      const room = rooms.get(roomId);
      if (room) {
        socket.join(roomId);
        
        // Add user to room
        room.users.set(socket.id, {
          id: socket.id,
          name: userName,
          score: 0,
          answers: [],
          completedAt: null
        });

        // Notify host
        io.to(room.host).emit('user-joined', {
          userId: socket.id,
          userName,
          totalUsers: room.users.size
        });

        // Send current room status to user
        socket.emit('room-joined', {
          roomId,
          quizStarted: room.quizStarted,
          totalQuestions: room.questions.length,
          settings: room.settings
        });

        console.log(`${userName} joined room ${roomId}`);
      } else {
        socket.emit('error', 'Room not found');
      }
    });

    // User submits answer
    socket.on('user-submit-answer', ({ roomId, questionIndex, answer, timeLeft }) => {
      const room = rooms.get(roomId);
      if (room && room.quizStarted) {
        const user = room.users.get(socket.id);
        if (user) {
          // Check if answer is correct
          const currentQuestion = room.questions[questionIndex];
          const isCorrect = answer === currentQuestion.correctAnswer;
          
          // Calculate score: 100 base points + time bonus (10 points per second left)
          const timeBonus = timeLeft * 10;
          const pointsEarned = isCorrect ? (100 + timeBonus) : 0;
          
          // Update user score
          user.score += pointsEarned;
          user.answers.push({
            questionIndex,
            answer,
            isCorrect,
            pointsEarned,
            timeLeft
          });

          // Check if user completed all questions
          if (user.answers.length === room.questions.length) {
            user.completedAt = Date.now();
          }

          // Notify host of score update
          io.to(room.host).emit('score-updated', {
            userId: socket.id,
            userName: user.name,
            score: user.score,
            completed: user.answers.length === room.questions.length,
            isCorrect,
            pointsEarned
          });

          // Send confirmation to user
          socket.emit('answer-submitted', {
            isCorrect,
            pointsEarned,
            newScore: user.score
          });

          console.log(`${user.name} answered question ${questionIndex + 1} in room ${roomId}: ${isCorrect ? 'Correct' : 'Wrong'} (+${pointsEarned} points)`);
        }
      }
    });

    // Get leaderboard
    socket.on('get-leaderboard', ({ roomId }) => {
      const room = rooms.get(roomId);
      if (room) {
        const leaderboard = Array.from(room.users.values())
          .sort((a, b) => {
            if (a.score !== b.score) return b.score - a.score;
            return (a.completedAt || Infinity) - (b.completedAt || Infinity);
          })
          .slice(0, room.settings.topPlayers);

        socket.emit('leaderboard-update', { leaderboard });
        console.log(`Leaderboard sent for room ${roomId}`);
      }
    });

    // ============ DISCONNECT ============

    // Handle disconnection
    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      
      // Check all rooms for this user
      rooms.forEach((room, roomId) => {
        // If user was in this room
        if (room.users.has(socket.id)) {
          const userName = room.users.get(socket.id).name;
          room.users.delete(socket.id);
          
          // Notify host
          io.to(room.host).emit('user-left', {
            userId: socket.id,
            userName,
            totalUsers: room.users.size
          });
          
          console.log(`${userName} left room ${roomId}`);
        }
        
        // If host disconnected, clean up the room
        if (room.host === socket.id) {
          io.to(roomId).emit('host-disconnected');
          rooms.delete(roomId);
          console.log(`Room ${roomId} closed because host disconnected`);
        }
      });
    });
  });

  res.end();
};

export default SocketHandler;

// Important: Disable bodyParser for socket.io
export const config = {
  api: {
    bodyParser: false
  }
};