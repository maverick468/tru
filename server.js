const path = require('path');
const express = require('express');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
const publicDir = path.join(__dirname, 'public');

const LIVEKIT_URL = process.env.LIVEKIT_URL || 'wss://tru-svtaahe3.livekit.cloud';
const LIVEKIT_API_KEY = process.env.LIVEKIT_API_KEY || 'APIx7bwnogfkCW9';
const LIVEKIT_API_SECRET = process.env.LIVEKIT_API_SECRET || 'LdKqC0NXoE0R49WDvGwXvDevacntCdDbWhPXwpnzC1N';

app.use(express.static(publicDir));

// Generate a room token for anyone entering a roomCode
app.get('/token', async (req, res) => {
  const roomCode = (req.query.room || '').trim().toLowerCase();
  if (!roomCode) return res.status(400).json({ error: 'Room code required' });

  const participantName = 'user-' + Math.random().toString(36).substring(2, 7);
  const at = new AccessToken(LIVEKIT_API_KEY, LIVEKIT_API_SECRET, {
    identity: participantName,
  });

  at.addGrant({
    roomJoin: true,
    room: roomCode,
    canPublish: true,
    canSubscribe: true,
  });

  const token = await at.toJwt();
  res.json({ token, url: LIVEKIT_URL });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});