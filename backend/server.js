require('dotenv').config();
const path = require('path');
const { spawn } = require('child_process');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const http = require('http');
const { init } = require('./utils/socketService');

const app = express();
const server = http.createServer(app);
const io = init(server);

const authRoutes = require('./routes/authRoutes');
const physioRoutes = require('./routes/physioRoutes');
const sensorRoutes = require('./routes/sensorRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const stripeWebhookRoutes = require('./routes/stripeWebhook');
const physioDashboardRoutes = require('./routes/physioDashboardRoutes');
const postureRoutes = require('./routes/postureRoutes');
const cancellationRoutes = require('./routes/cancellationRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const supportRoutes = require('./routes/supportRoutes');
const sensorDataRoutes = require('./routes/sensorDataRoutes');
const chatRoutes = require('./routes/chatRoutes');

app.disable('x-powered-by');

// Environment Variables
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('MONGODB_URI is not set. Please define it in backend/.env');
  process.exit(1);
}

const maskedUri = MONGODB_URI.replace(/\/\/.*@/, '//****@');
console.log('Using MongoDB URI:', maskedUri);

function maybeStartMlService() {
  if (process.env.VERCEL) return;

  const enabled = String(process.env.START_ML_SERVICE || '').trim().toLowerCase();
  if (!['1', 'true', 'yes'].includes(enabled)) return;

  const host = process.env.ML_SERVICE_HOST || '127.0.0.1';
  const port = process.env.ML_SERVICE_PORT || '5002';
  const args = ['-m', 'uvicorn', 'ml.predict:app', '--host', host, '--port', String(port)];

  const mlProcess = spawn('python', args, {
    cwd: __dirname,
    stdio: 'inherit',
    windowsHide: true
  });

  mlProcess.on('error', (err) => {
    console.error('ML service failed to start:', err.message);
  });
}

async function connectMongo() {
  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      dbName: 'postureaware',
      serverSelectionTimeoutMS: 5000
    });
    console.log(`Connected to MongoDB: ${conn.connection.name}`);
    console.log(`Database Host: ${conn.connection.host}`);
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
  }
}

connectMongo();
maybeStartMlService();

// Stripe Webhook - must be before express.json
app.use('/api/stripe', stripeWebhookRoutes);

// Middleware
app.use(express.json({
  verify: (req, res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(cors());

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/physio', physioRoutes);
app.use('/api/physio', physioDashboardRoutes);
app.use('/api/sensor', sensorRoutes);
app.use('/api/posture', postureRoutes);
app.use('/api', paymentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/cancellations', cancellationRoutes);
app.use('/api/appointments', appointmentRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/sensor-data', sensorDataRoutes);
app.use('/api/chat', chatRoutes);

// Healthcheck
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Basic Route
app.get('/', (req, res) => {
  res.send('Posture Aware Chair Backend is running');
});

app.get('/dashboard', (req, res) => {
  res.send(`
    <html>
    <head>
      <title>Live FSR Dashboard</title>
      <script src="/socket.io/socket.io.js"></script>
    </head>
    <body>
      <h2>Live Sensor Data</h2>

      <p>FSR1: <span id="fsr1">0</span></p>
      <p>FSR2: <span id="fsr2">0</span></p>
      <p>FSR3: <span id="fsr3">0</span></p>
      <p>FSR4: <span id="fsr4">0</span></p>
      <p>FSR5: <span id="fsr5">0</span></p>
      <p>FSR6: <span id="fsr6">0</span></p>
      <p>FSR7: <span id="fsr7">0</span></p>
      <p>FSR8: <span id="fsr8">0</span></p>
      <p>FSR9: <span id="fsr9">0</span></p>
      <p>Posture: <span id="posture">Unknown</span></p>
      <p>Time: <span id="time">-</span></p>

      <script>
        const socket = io();

        socket.on('fsr-update', (data) => {
          document.getElementById('fsr1').innerText = data.fsr1;
          document.getElementById('fsr2').innerText = data.fsr2;
          document.getElementById('fsr3').innerText = data.fsr3;
          document.getElementById('fsr4').innerText = data.fsr4;
          document.getElementById('fsr5').innerText = data.fsr5;
          document.getElementById('fsr6').innerText = data.fsr6;
          document.getElementById('fsr7').innerText = data.fsr7;
          document.getElementById('fsr8').innerText = data.fsr8;
          document.getElementById('fsr9').innerText = data.fsr9;
          document.getElementById('posture').innerText = data.posture || 'Unknown';
          document.getElementById('time').innerText = new Date(data.timestamp).toLocaleTimeString();
        });
      </script>

    </body>
    </html>
  `);
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

// Initialize Cron Jobs
const { initCronJobs } = require('./services/cronService');
initCronJobs();

// Start Server (listen on all network interfaces)
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server is running on http://0.0.0.0:${PORT}`);
  console.log(`Local network access: http://192.168.1.174:${PORT}`);
});

module.exports = app;
