const express = require('express');
const FsrSensorData = require('../models/FsrSensorData');
const Device = require('../models/Device');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { checkAndSendPostureAlert } = require('../services/postureAlertService');

// Log file setup
const LOG_FILE = path.join(__dirname, '../esp32-payloads.log');
const logPayload = (payload) => {
  const logEntry = `[${new Date().toISOString()}] ${JSON.stringify(payload)}\n`;
  fs.appendFile(LOG_FILE, logEntry, (err) => {
    if (err) console.error('Failed to write payload log:', err);
  });
};

const reportDebug = (hypothesisId, location, msg, data = {}) => {
  try {
    const envPath = path.join(__dirname, '../../.dbg/posture-bad-prediction.env');
    let url = 'http://127.0.0.1:7777/event';
    let sessionId = 'posture-bad-prediction';
    try {
      const env = fs.readFileSync(envPath, 'utf8');
      url = env.match(/DEBUG_SERVER_URL=(.+)/)?.[1] || url;
      sessionId = env.match(/DEBUG_SESSION_ID=(.+)/)?.[1] || sessionId;
    } catch {}
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, runId: 'pre-fix', hypothesisId, location, msg: `[DEBUG] ${msg}`, data, ts: Date.now() })
    }).catch(() => {});
  } catch {}
};

const router = express.Router();

const LABEL_MAP = {
  0: 'Ideal',
  1: 'Forward Lean',
  2: 'Backward Lean',
  3: 'Left Lean',
  4: 'Right Lean'
};

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://127.0.0.1:5002/predict';
const SENSOR_BOOST = Number(process.env.SENSOR_BOOST || '1.0');
const MERGE_WINDOW_MS = Number(process.env.MERGE_WINDOW_MS || '1500');
const BUFFER_TTL_MS = Number(process.env.BUFFER_TTL_MS || '5000');
const OCCUPANCY_THRESHOLD = Number(process.env.OCCUPANCY_THRESHOLD || '200');
const SAMPLE_LIMIT = 35;
const NODE_B_SENSOR_KEYS = ['fsr7', 'fsr8', 'fsr9'];
const NODE_B_PIN_MAP = {
  fsr7: 'GPIO34',
  fsr8: 'GPIO35',
  fsr9: 'GPIO32'
};
const NODE_B_KEY_ALIASES = {
  fsr7: ['FSR7', 'FSR_7', 'sensor7', 'rear1'],
  fsr8: ['FSR8', 'FSR_8', 'sensor8', 'rear2'],
  fsr9: ['FSR9', 'FSR_9', 'sensor9', 'rear3']
};

function pickSensorValues(source, keys) {
  const picked = {};
  keys.forEach((key) => {
    picked[key] = source?.[key];
  });
  return picked;
}

function analyzeNodeBPayloadKeys(payload) {
  const payloadKeys = Object.keys(payload || {});
  const aliasHits = {};
  Object.entries(NODE_B_KEY_ALIASES).forEach(([expectedKey, aliases]) => {
    aliasHits[expectedKey] = aliases.filter((alias) => payloadKeys.includes(alias));
  });

  const unexpectedSensorKeys = payloadKeys.filter((key) => {
    if (NODE_B_SENSOR_KEYS.includes(key)) return false;
    return /(fsr|sensor|rear)/i.test(key);
  });

  return {
    expectedKeysPresent: NODE_B_SENSOR_KEYS.filter((key) => payloadKeys.includes(key)),
    missingExpectedKeys: NODE_B_SENSOR_KEYS.filter((key) => !payloadKeys.includes(key)),
    aliasHits,
    unexpectedSensorKeys
  };
}

function buildOverwriteAudit(beforeValues, incomingValues, afterValues) {
  return NODE_B_SENSOR_KEYS.reduce((acc, key) => {
    const before = beforeValues?.[key];
    const incoming = incomingValues?.[key];
    const after = afterValues?.[key];
    acc[key] = {
      before,
      incoming,
      after,
      overwroteNonZeroWithZero: Number(before || 0) > 0 && Number(incoming || 0) === 0 && Number(after || 0) === 0
    };
    return acc;
  }, {});
}

// Async function to get prediction from ML service
async function getPrediction(predictionPayload) {
  try {
    console.log("Sending to ML:", predictionPayload);
    const response = await axios.post(ML_SERVICE_URL, predictionPayload, {
      timeout: 1000
    });
    return response.data || { posture: 'Unknown', confidence: 0, occupied: false };
  } catch (err) {
    return { posture: 'Unknown', raw_posture: 'Unknown', confidence: 0, occupied: false, faulty_sensors: [] };
  }
}

async function resolveUserBmi(deviceId) {
  try {
    const device = await Device.findOne({ deviceId }).populate('userId', 'bmi').lean();
    const bmi = device?.userId?.bmi;
    return typeof bmi === 'number' ? bmi : null;
  } catch (error) {
    return null;
  }
}

// Data Buffer for merging dual-ESP32 nodes
const buffer = {};

// Memory Cleanup for buffer (every 2 seconds)
setInterval(() => {
  const now = Date.now();
  for (const key in buffer) {
    if (now - buffer[key].lastSeen > BUFFER_TTL_MS) {
      console.log(`🧹 Cleaning stale buffer entry: ${key}`);
      delete buffer[key];
    }
  }
}, 2000);

// Recording state (In-memory)
let recordingState = {
  isRecording: false,
  selectedLabel: null,
  posture: null,
  sampleCount: 0,
  sessionId: 0
};

// Global Latest Sample (for real-time polling without DB)
let latestSample = {
  fsr1: 0, fsr2: 0, fsr3: 0, fsr4: 0, fsr5: 0, fsr6: 0,
  fsr7: 0, fsr8: 0, fsr9: 0,
  posture: 'Unknown',
  rawPosture: 'Unknown',
  confidence: 0,
  bmi: null,
  sensorHealth: null,
  occupied: false
};

let nodeBDebug = {
  lastUpdated: null,
  deviceId: null,
  pinMapping: NODE_B_PIN_MAP,
  rawRequestBody: null,
  parsedRequest: null,
  keyAudit: null,
  rawNodeBValues: pickSensorValues({}, NODE_B_SENSOR_KEYS),
  bufferBeforeMerge: pickSensorValues({}, NODE_B_SENSOR_KEYS),
  bufferAfterMerge: pickSensorValues({}, NODE_B_SENSOR_KEYS),
  latestSampleValues: pickSensorValues(latestSample, NODE_B_SENSOR_KEYS),
  overwriteAudit: null,
  mergedValues: pickSensorValues({}, NODE_B_SENSOR_KEYS),
  mergedSampleComplete: false,
  healthStatus: null
};

router.post('/start', (req, res) => {
  const { label } = req.body;
  
  // Validate label (0-4)
  const labelNum = parseInt(label);
  if (isNaN(labelNum) || labelNum < 0 || labelNum > 4) {
    return res.status(400).json({ success: false, message: 'Invalid label. Must be 0-4.' });
  }

  recordingState.sessionId++;
  recordingState.isRecording = true;
  recordingState.selectedLabel = labelNum;
  recordingState.posture = LABEL_MAP[labelNum];
  recordingState.sampleCount = 0;

  console.log(`🚀 Session ${recordingState.sessionId} started for label ${labelNum} (${recordingState.posture})`);
  res.status(200).json({ success: true, message: 'Recording started', state: recordingState });
});

router.post('/stop', (req, res) => {
  recordingState.isRecording = false;
  console.log(`⏹️ Recording stopped for Session ${recordingState.sessionId}. Total samples: ${recordingState.sampleCount}`);
  res.status(200).json({ success: true, message: 'Recording stopped', state: recordingState });
});

router.get('/download', async (req, res) => {
  try {
    const data = await FsrSensorData.find({ label: { $ne: null } }).sort({ timestamp: 1 });
    
    if (data.length === 0) {
      return res.status(404).json({ success: false, message: 'No recorded data found' });
    }

    const headers = ['sessionId', 'timestamp', 'deviceId', 'fsr1', 'fsr2', 'fsr3', 'fsr4', 'fsr5', 'fsr6', 'fsr7', 'fsr8', 'fsr9', 'label', 'posture'];
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const val = row[header];
        if (header === 'timestamp' && val instanceof Date) return val.getTime();
        return val !== undefined && val !== null ? val : '';
      });
      csvRows.push(values.join(','));
    }

    const csvContent = csvRows.join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=posture_dataset.csv');
    res.status(200).send(csvContent);
  } catch (err) {
    console.error('Download error:', err);
    res.status(500).json({ success: false, message: 'Server error during download' });
  }
});

router.post('/', async (req, res) => {
  try {
    const payload = req.body || {};
    console.log("ESP32 Payload:", payload);
    logPayload(payload);
    const deviceId = payload.deviceId || "unknown";
    const rawRequestBody = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(payload);
    const nodeBKeysPresent = NODE_B_SENSOR_KEYS.some((key) => payload[key] !== undefined);
    const nodeBKeyAudit = analyzeNodeBPayloadKeys(payload);
    // #region debug-point A:payload-entry
    reportDebug('A', 'sensorDataRoutes.js:payload-entry', 'Incoming payload received', {
      deviceId,
      node: payload.node || null,
      sensors: Object.fromEntries(Object.entries(payload).filter(([k]) => k.startsWith('fsr'))),
      rawRequestBody,
      nodeBKeyAudit
    });
    // #endregion
    
    // Determine which node this is (prefer explicit node field)
    // Node A usually sends fsr1-6, Node B sends fsr7-9
    let node = payload.node ? String(payload.node).trim().toUpperCase() : undefined;
    if (!node) {
      const hasA = (
        payload.fsr1 !== undefined || payload.fsr2 !== undefined || payload.fsr3 !== undefined ||
        payload.fsr4 !== undefined || payload.fsr5 !== undefined || payload.fsr6 !== undefined
      );
      const hasB = (payload.fsr7 !== undefined || payload.fsr8 !== undefined || payload.fsr9 !== undefined);
      if (hasA && !hasB) node = 'A';
      else if (hasB && !hasA) node = 'B';
      else if (hasA && hasB) node = 'BOTH'; // If somehow one node sends all
    }
    console.log("Detected Node:", node);
    // #region debug-point B:node-detect
    reportDebug('B', 'sensorDataRoutes.js:node-detect', 'Node detection completed', {
      deviceId,
      node: node || null
    });
    // #endregion
    
    // MANDATORY: Use Server Time for synchronization
    const ts = Date.now();

    const key = deviceId;
    if (!buffer[key]) {
      buffer[key] = { deviceId, nodes: {}, timestamps: {}, lastSeen: ts };
    }
    buffer[key].lastSeen = ts;
    const nodeBBufferBefore = pickSensorValues(buffer[key], NODE_B_SENSOR_KEYS);

    if (node === 'B' || node === 'BOTH' || nodeBKeysPresent) {
      nodeBDebug = {
        ...nodeBDebug,
        lastUpdated: new Date(ts).toISOString(),
        deviceId,
        rawRequestBody,
        parsedRequest: payload,
        keyAudit: nodeBKeyAudit,
        rawNodeBValues: pickSensorValues(payload, NODE_B_SENSOR_KEYS),
        bufferBeforeMerge: nodeBBufferBefore
      };
      console.log('🔎 Node B audit - raw request body:', rawRequestBody);
      console.log('🔎 Node B audit - parsed request:', pickSensorValues(payload, NODE_B_SENSOR_KEYS));
      console.log('🔎 Node B audit - key audit:', nodeBKeyAudit);
    }

    // MERGE STRATEGY: Only take relevant sensors for each node to avoid overwriting with 0s
    if (node === 'A') {
      buffer[key].timestamps.A = ts;
      ['fsr1','fsr2','fsr3','fsr4','fsr5','fsr6'].forEach(k => {
        if (payload[k] !== undefined) {
          let val = payload[k];
          // SENSITIVITY BOOST for all sensors: Increase value by 50%
          if (typeof val === 'number' && val > 0) {
            val = Math.min(4095, Math.floor(val * SENSOR_BOOST));
          }
          buffer[key][k] = val;
          latestSample[k] = val; // Update global state
        }
      });
      buffer[key].nodes['A'] = true;
    } else if (node === 'B') {
      buffer[key].timestamps.B = ts;
      ['fsr7','fsr8','fsr9'].forEach(k => {
        if (payload[k] !== undefined) {
          let val = payload[k];
          // SENSITIVITY BOOST for all sensors: Increase value by 50%
          if (typeof val === 'number' && val > 0) {
            val = Math.min(4095, Math.floor(val * SENSOR_BOOST));
          }
          buffer[key][k] = val;
          latestSample[k] = val; // Update global state
        }
      });
      buffer[key].nodes['B'] = true;
    } else {
      // If node unknown or BOTH, take everything provided
      Object.assign(buffer[key], payload);
      Object.keys(payload).forEach(k => {
        if (k.startsWith('fsr')) latestSample[k] = payload[k];
      });
      if (node === 'BOTH') {
        buffer[key].timestamps.A = ts;
        buffer[key].timestamps.B = ts;
        buffer[key].nodes['A'] = true;
        buffer[key].nodes['B'] = true;
      }
    }

    // Update common latestSample fields
    latestSample.timestamp = ts; // Use raw number for consistent time comparison
    latestSample.deviceId = deviceId;

    if (node === 'B' || node === 'BOTH' || nodeBKeysPresent) {
      const nodeBBufferAfter = pickSensorValues(buffer[key], NODE_B_SENSOR_KEYS);
      nodeBDebug = {
        ...nodeBDebug,
        bufferAfterMerge: nodeBBufferAfter,
        latestSampleValues: pickSensorValues(latestSample, NODE_B_SENSOR_KEYS),
        overwriteAudit: buildOverwriteAudit(nodeBBufferBefore, pickSensorValues(payload, NODE_B_SENSOR_KEYS), nodeBBufferAfter)
      };
      console.log('🔎 Node B audit - buffer after merge:', nodeBBufferAfter);
      console.log('🔎 Node B audit - latest sample values:', nodeBDebug.latestSampleValues);
      console.log('🔎 Node B audit - overwrite audit:', nodeBDebug.overwriteAudit);
    }

    console.log(`📥 DATA [Node ${node || '?'}] Key: ${key}. Progress: ${Object.keys(buffer[key].nodes).length}/2`);

    // COMPLETENESS CHECK: Need both halves for DB saving
    const isComplete = (
      buffer[key].nodes['A'] &&
      buffer[key].nodes['B'] &&
      buffer[key].timestamps.A &&
      buffer[key].timestamps.B &&
      Math.abs(buffer[key].timestamps.A - buffer[key].timestamps.B) <= MERGE_WINDOW_MS
    );
    // #region debug-point B:merge-state
    reportDebug('B', 'sensorDataRoutes.js:merge-state', 'Merge state evaluated', {
      deviceId,
      isComplete,
      timestamps: buffer[key].timestamps,
      nodes: buffer[key].nodes,
      deltaMs: buffer[key].timestamps.A && buffer[key].timestamps.B ? Math.abs(buffer[key].timestamps.A - buffer[key].timestamps.B) : null
    });
    // #endregion

    if (isComplete) {
      const mergedData = buffer[key];
      console.log(`✅ MERGED COMPLETE SAMPLE (Session ${recordingState.sessionId})`);
      const bmi = await resolveUserBmi(deviceId);
      
      const totalPressure =
        (Number(mergedData.fsr1) || 0) + (Number(mergedData.fsr2) || 0) + (Number(mergedData.fsr3) || 0) +
        (Number(mergedData.fsr4) || 0) + (Number(mergedData.fsr5) || 0) + (Number(mergedData.fsr6) || 0) +
        (Number(mergedData.fsr7) || 0) + (Number(mergedData.fsr8) || 0) + (Number(mergedData.fsr9) || 0);
      const occupied = totalPressure >= OCCUPANCY_THRESHOLD;
      latestSample.occupied = occupied;
      latestSample.bmi = bmi;
      // #region debug-point C:occupancy
      reportDebug('C', 'sensorDataRoutes.js:occupancy', 'Occupancy evaluated for merged sample', {
        deviceId,
        totalPressure,
        threshold: OCCUPANCY_THRESHOLD,
        occupied
      });
      // #endregion

      let predictionResult = {
        posture: 'Unknown',
        raw_posture: 'Unknown',
        confidence: 0,
        occupied,
        bmi,
        faulty_sensors: [],
        sensor_health: null
      };
      if (occupied || bmi !== null) {
        const predictionPayload = {
          deviceId,
          fsr1: mergedData.fsr1 || 0,
          fsr2: mergedData.fsr2 || 0,
          fsr3: mergedData.fsr3 || 0,
          fsr4: mergedData.fsr4 || 0,
          fsr5: mergedData.fsr5 || 0,
          fsr6: mergedData.fsr6 || 0,
          fsr7: mergedData.fsr7 || 0,
          fsr8: mergedData.fsr8 || 0,
          fsr9: mergedData.fsr9 || 0,
          bmi
        };
        // #region debug-point D:ml-request
        reportDebug('D', 'sensorDataRoutes.js:ml-request', 'Sending merged data to ML', {
          ...predictionPayload
        });
        // #endregion
        predictionResult = await getPrediction(predictionPayload);
      }
      
      console.log("ML Prediction:", predictionResult.posture);
      // #region debug-point D:ml-response
      reportDebug('D', 'sensorDataRoutes.js:ml-response', 'ML prediction resolved', {
        deviceId,
        occupied,
        predictedPosture: predictionResult.posture,
        rawPosture: predictionResult.raw_posture,
        confidence: predictionResult.confidence,
        faultySensors: predictionResult.faulty_sensors || []
      });
      // #endregion
      
      // Check posture and send alerts if needed
      try {
        const device = await Device.findOne({ deviceId }).populate('userId', '_id').lean();
        if (device && device.userId) {
          await checkAndSendPostureAlert(device.userId._id.toString(), predictionResult.posture);
        }
      } catch (alertError) {
        console.error('[Sensor Data Route] Error checking posture alerts:', alertError);
      }
      
      // Update latestSample with prediction
      latestSample.posture = predictionResult.posture || 'Unknown';
      latestSample.rawPosture = predictionResult.raw_posture || predictionResult.posture || 'Unknown';
      latestSample.confidence = predictionResult.confidence || 0;
      latestSample.sensorHealth = predictionResult.sensor_health || null;
      latestSample.occupied = predictionResult.occupied ?? occupied;
      nodeBDebug = {
        ...nodeBDebug,
        mergedValues: pickSensorValues(mergedData, NODE_B_SENSOR_KEYS),
        mergedSampleComplete: true,
        healthStatus: predictionResult.sensor_health?.sensors
          ? pickSensorValues(predictionResult.sensor_health.sensors, NODE_B_SENSOR_KEYS)
          : null,
        latestSampleValues: pickSensorValues(latestSample, NODE_B_SENSOR_KEYS)
      };
      console.log('🔎 Node B audit - merged sample:', nodeBDebug.mergedValues);
      
      // Save ONLY if recording is ON
      if (occupied && recordingState.isRecording && recordingState.selectedLabel !== null) {
        const sensorData = {
          sessionId: recordingState.sessionId,
          timestamp: new Date(ts),
          deviceId: mergedData.deviceId,
          fsr1: mergedData.fsr1 || 0,
          fsr2: mergedData.fsr2 || 0,
          fsr3: mergedData.fsr3 || 0,
          fsr4: mergedData.fsr4 || 0,
          fsr5: mergedData.fsr5 || 0,
          fsr6: mergedData.fsr6 || 0,
          fsr7: mergedData.fsr7 || 0,
          fsr8: mergedData.fsr8 || 0,
          fsr9: mergedData.fsr9 || 0,
          bmi,
          label: recordingState.selectedLabel,
          posture: predictionResult.posture || 'Unknown',
          confidence: predictionResult.confidence || 0,
          occupied: predictionResult.occupied ?? occupied,
          sensorHealth: predictionResult.sensor_health || null
        };

        const doc = new FsrSensorData(sensorData);
        await doc.save();
        recordingState.sampleCount++;

        if (recordingState.sampleCount >= SAMPLE_LIMIT) {
          recordingState.isRecording = false;
          console.log(`🎯 AUTO-STOP: Session ${recordingState.sessionId} complete.`);
        }
      }

    } else {
      // If not complete, keep previous posture
      latestSample.posture = latestSample.posture || 'Unknown';
      nodeBDebug = {
        ...nodeBDebug,
        mergedValues: pickSensorValues(buffer[key], NODE_B_SENSOR_KEYS),
        mergedSampleComplete: false,
        latestSampleValues: pickSensorValues(latestSample, NODE_B_SENSOR_KEYS)
      };
      // #region debug-point E:incomplete-sample
      reportDebug('E', 'sensorDataRoutes.js:incomplete-sample', 'Sample incomplete; latest posture retained', {
        deviceId,
        retainedPosture: latestSample.posture,
        nodes: buffer[key].nodes,
        timestamps: buffer[key].timestamps
      });
      // #endregion
    }

    // Live Update via Socket - Emit with latest state
    try {
      const { getIO } = require('../utils/socketService');
      const io = getIO();
      // Use volatile emit for high-frequency sensor data (doesn't buffer if client is slow)
      io.volatile.emit('fsr-update', {
        ...latestSample,
        isRecording: recordingState.isRecording,
        sampleCount: recordingState.sampleCount,
        sessionId: recordingState.sessionId,
        deviceId: deviceId,
        timestamp: ts
      });
    } catch (err) {
      console.error('Socket emission error:', err.message);
    }

    return res.sendStatus(200);
  } catch (err) {
    console.error('❌ Sensor route error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
});

router.get('/debug-node-b', async (req, res) => {
  try {
    const deviceId = req.query.deviceId || latestSample.deviceId || nodeBDebug.deviceId || 'unknown';
    const bufferEntry = buffer[deviceId] || null;
    const mergedValues = bufferEntry ? pickSensorValues(bufferEntry, NODE_B_SENSOR_KEYS) : nodeBDebug.mergedValues;

    return res.status(200).json({
      success: true,
      data: {
        deviceId,
        expectedPinMapping: NODE_B_PIN_MAP,
        expectedKeys: NODE_B_SENSOR_KEYS,
        rawRequestBody: nodeBDebug.rawRequestBody,
        parsedRequest: nodeBDebug.parsedRequest,
        keyAudit: nodeBDebug.keyAudit,
        rawNodeBValues: nodeBDebug.rawNodeBValues,
        bufferBeforeMerge: nodeBDebug.bufferBeforeMerge,
        bufferAfterMerge: nodeBDebug.bufferAfterMerge,
        overwriteAudit: nodeBDebug.overwriteAudit,
        mergedValues,
        latestSampleValues: pickSensorValues(latestSample, NODE_B_SENSOR_KEYS),
        mergedSampleComplete: nodeBDebug.mergedSampleComplete,
        healthStatus: nodeBDebug.healthStatus,
        timestamps: bufferEntry?.timestamps || null,
        nodes: bufferEntry?.nodes || null,
        lastUpdated: nodeBDebug.lastUpdated
      }
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/today', async (req, res) => {
  try {
    // Get start of today (local time)
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    
    const todayData = await FsrSensorData.find({ 
      timestamp: { $gte: startOfDay },
      occupied: true 
    }).lean();

    // Calculate today's score
    const totalSamples = todayData.length;
    const idealCount = todayData.filter(s => s.posture === 'Ideal').length;
    const score = totalSamples > 0 ? Math.round((idealCount / totalSamples) * 100) : 0;
    
    // Also calculate hours tracked (approx)
    const hoursTracked = (totalSamples / 30).toFixed(1); // assuming ~30 samples/hour
    const goodPostureHours = ((idealCount / 30)).toFixed(1);
    
    return res.status(200).json({ 
      success: true, 
      data: {
        score,
        hoursTracked,
        goodPostureHours,
        totalSamples,
        idealCount
      }
    });
  } catch (err) {
    console.error('Today score error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/history', async (req, res) => {
  try {
    const { period = 'week' } = req.query;
    let daysAgo = 7; // Default to week
    if (period === 'month') daysAgo = 30;
    if (period === 'year') daysAgo = 365;
    
    const cutoff = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const history = await FsrSensorData.find({ 
      timestamp: { $gte: cutoff },
      occupied: true 
    }).sort({ timestamp: 1 }).lean();

    // Calculate statistics
    const totalSamples = history.length;
    const idealCount = history.filter(s => s.posture === 'Ideal').length;
    const forwardCount = history.filter(s => s.posture && s.posture.includes('Forward')).length;
    const backwardCount = history.filter(s => s.posture && s.posture.includes('Backward')).length;
    const leftCount = history.filter(s => s.posture && s.posture.includes('Left')).length;
    const rightCount = history.filter(s => s.posture && s.posture.includes('Right')).length;
    
    const goodPosturePercent = totalSamples > 0 ? Math.round((idealCount / totalSamples) * 100) : 0;
    const alerts = Math.max(0, totalSamples - idealCount);
    
    // Calculate breakdown percentages
    const excellentPercent = totalSamples > 0 ? Math.round((idealCount / totalSamples) * 100) : 0;
    const goodPercent = totalSamples > 0 ? Math.round(((leftCount + rightCount) / totalSamples) * 100) : 0;
    const fairPercent = totalSamples > 0 ? Math.round((forwardCount / totalSamples) * 100) : 0;
    const poorPercent = totalSamples > 0 ? Math.round((backwardCount / totalSamples) * 100) : 0;

    return res.status(200).json({ 
      success: true, 
      data: {
        score: goodPosturePercent,
        trend: goodPosturePercent > 75 ? '+5' : '-2',
        trendDirection: goodPosturePercent > 75 ? 'up' : 'down',
        dailyAverage: `${goodPosturePercent}%`,
        dailyTrend: goodPosturePercent > 75 ? '+3%' : '-1%',
        goodPostureTime: `${Math.round(totalSamples / 30)}h`,
        alerts,
        alertsTrend: alerts < 10 ? '-5' : '+2',
        activeDays: Math.min(daysAgo, Math.ceil(totalSamples / 50)),
        activeDaysSubtext: `Out of ${daysAgo} days`,
        breakdown: {
          excellent: excellentPercent,
          good: goodPercent,
          fair: fairPercent,
          poor: poorPercent
        },
        peakHours: [
          { time: '10AM', label: 'Morning Focus', score: `${goodPosturePercent + 10}%`, colorBg: '#DCFCE7', colorText: '#15803D' },
          { time: '4PM', label: 'Afternoon Slump', score: `${Math.max(50, goodPosturePercent - 10)}%`, colorBg: '#FEF9C3', colorText: '#A16207' }
        ],
        recommendations: [
          'Take short breaks every hour',
          'Practice neck stretches 3x daily',
          'Consider ergonomic chair adjustment'
        ]
      }
    });
  } catch (err) {
    console.error('History error:', err);
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/latest', async (req, res) => {
  try {
    // 1. Check in-memory latest sample first (Real-time)
    if (latestSample) {
      // #region debug-point E:latest-read
      reportDebug('E', 'sensorDataRoutes.js:latest-read', 'Latest sample served from memory', {
        posture: latestSample.posture,
        occupied: latestSample.occupied,
        fsr1: latestSample.fsr1 || 0,
        fsr2: latestSample.fsr2 || 0,
        fsr3: latestSample.fsr3 || 0,
        fsr4: latestSample.fsr4 || 0,
        fsr5: latestSample.fsr5 || 0,
        fsr6: latestSample.fsr6 || 0,
        fsr7: latestSample.fsr7 || 0,
        fsr8: latestSample.fsr8 || 0,
        fsr9: latestSample.fsr9 || 0
      });
      // #endregion
      return res.status(200).json({ success: true, data: latestSample });
    }

    // 2. Fallback to Database if no live data in memory
    const latest = await FsrSensorData.findOne({}).sort({ timestamp: -1 }).lean();
    return res.status(200).json({ success: true, data: latest || null });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
