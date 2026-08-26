
const fs = require('fs');
const path = require('path');

const LOG_FILE = path.join(__dirname, 'esp32-payloads.log');

if (!fs.existsSync(LOG_FILE)) {
  console.log('Log file does not exist yet. No payloads received.');
  process.exit(0);
}

const lines = fs.readFileSync(LOG_FILE, 'utf8').split('\n').filter(line => line.trim());

console.log(`=== LAST ${Math.min(5, lines.length)} ESP32 PAYLOADS ===\n`);

const last5 = lines.slice(-5);

last5.forEach((line, index) => {
  const parts = line.match(/\[(.*?)\] (.*)/);
  if (parts) {
    const timestamp = parts[1];
    const payloadStr = parts[2];
    let payload;
    try {
      payload = JSON.parse(payloadStr);
    } catch {
      payload = payloadStr;
    }
    console.log(`--- Payload ${index + 1} ---`);
    console.log('Timestamp:', timestamp);
    console.log('deviceId:', payload.deviceId || 'N/A');
    console.log('node:', payload.node || 'N/A');
    console.log('fsr1:', payload.fsr1);
    console.log('fsr2:', payload.fsr2);
    console.log('fsr3:', payload.fsr3);
    console.log('fsr4:', payload.fsr4);
    console.log('fsr5:', payload.fsr5);
    console.log('fsr6:', payload.fsr6);
    console.log('fsr7:', payload.fsr7);
    console.log('fsr8:', payload.fsr8);
    console.log('fsr9:', payload.fsr9);
    console.log();
  }
});
