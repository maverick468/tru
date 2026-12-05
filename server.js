const path = require('path');
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const publicDir = path.join(__dirname, 'SE');

// Silence Chrome DevTools well-known probe noise
app.get('/.well-known/appspecific/com.chrome.devtools.json', (req, res) => {
  res.status(204).end();
});

// Serve static frontend files from code-call/public
app.use(express.static(publicDir));

// Explicit fallback to public/index.html for root requests
app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

io.on('connection', (socket) => {
  socket.on('join-room', (roomCode) => {
    const room = io.sockets.adapter.rooms.get(roomCode);
    const numClients = room ? room.size : 0;

    if (numClients >= 2) {
      socket.emit('room-full');
      return;
    }

    socket.join(roomCode);
    if (numClients === 1) {
      socket.to(roomCode).emit('peer-joined');
    }
  });

  socket.on('signal', ({ roomCode, data }) => {
    socket.to(roomCode).emit('signal', data);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});