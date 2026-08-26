
const axios = require('axios');

const BASE_URL = 'http://localhost:5000/api/sensor-data';

// Test Payload 1: Node A (fsr1-fsr6)
const payload1 = {
  deviceId: 'chair01',
  node: 'A',
  fsr1: 350,
  fsr2: 140,
  fsr3: 280,
  fsr4: 600,
  fsr5: 400,
  fsr6: 680
};

// Test Payload 2: Node B (fsr7-fsr9)
const payload2 = {
  deviceId: 'chair01',
  node: 'B',
  fsr7: 470,
  fsr8: 420,
  fsr9: 520
};

// Test Payload 3: No node field but has fsr1-fsr6
const payload3 = {
  deviceId: 'chair01',
  fsr1: 350,
  fsr2: 140,
  fsr3: 280,
  fsr4: 600,
  fsr5: 400,
  fsr6: 680
};

// Test Payload 4: No node field but has fsr7-fsr9
const payload4 = {
  deviceId: 'chair01',
  fsr7: 470,
  fsr8: 420,
  fsr9: 520
};

// Test Payload 5: All zeros (causes Node ?)
const payload5 = {
  deviceId: 'chair01',
  fsr1: 0,
  fsr2: 0,
  fsr3: 0,
  fsr4: 0,
  fsr5: 0,
  fsr6: 0,
  fsr7: 0,
  fsr8: 0,
  fsr9: 0
};

const sendPayload = async (payload, name) => {
  console.log(`\n--- Sending ${name} ---`);
  console.log('Payload:', JSON.stringify(payload, null, 2));
  try {
    const response = await axios.post(BASE_URL, payload);
    console.log('Response:', response.status);
  } catch (error) {
    console.error('Error:', error.response ? error.response.data : error.message);
  }
};

// Send test payloads one after another
const main = async () => {
  console.log('Testing ESP32 Payloads...');
  console.log('Make sure backend server is running on port 5000!\n');
  
  await sendPayload(payload1, 'Payload 1 - Node A (with node field)');
  await new Promise(r => setTimeout(r, 1500));
  
  await sendPayload(payload2, 'Payload 2 - Node B (with node field)');
  await new Promise(r => setTimeout(r, 1500));
  
  await sendPayload(payload3, 'Payload 3 - Node A (no node field)');
  await new Promise(r => setTimeout(r, 1500));
  
  await sendPayload(payload4, 'Payload 4 - Node B (no node field)');
  await new Promise(r => setTimeout(r, 1500));
  
  await sendPayload(payload5, 'Payload 5 - All Zeros (causes Node ?)');
  
  console.log('\nTest complete!');
};

main();
