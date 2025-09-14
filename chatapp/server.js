const express = require('express');
const http = require('http');
const bcrypt = require('bcrypt');
const session = require('express-session');
const { Server } = require('socket.io');
const { users, addUser, findUser } = require('./users');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use(session({
  secret: 'secretKey',
  resave: false,
  saveUninitialized: false
}));

// Routes
app.get('/', (req, res) => {
  if (req.session.user) return res.redirect('/chat.html');
  res.sendFile(__dirname + '/public/index.html');
});

app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = findUser(username);

  if (user && await bcrypt.compare(password, user.password)) {
    req.session.user = username;
    res.redirect('/chat.html');
  } else {
    res.send('Login failed. <a href="/">Try again</a>');
  }
});

app.post('/register', async (req, res) => {
  const { username, password } = req.body;
  const exists = findUser(username);
  if (exists) return res.send('User exists. <a href="/">Try again</a>');

  const hashed = await bcrypt.hash(password, 10);
  addUser({ username, password: hashed });
  req.session.user = username;
  res.redirect('/chat.html');
});

// Socket.IO for real-time messages
io.on('connection', (socket) => {
  socket.on('chat message', ({ user, message }) => {
    io.emit('chat message', { user, message });
  });
});

server.listen(3000, () => {
  console.log('✅ Server running on http://localhost:3000');
});
