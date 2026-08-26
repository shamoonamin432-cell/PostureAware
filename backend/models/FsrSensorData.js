const mongoose = require('mongoose');

const fsrSensorDataSchema = new mongoose.Schema(
  {
    deviceId: { type: String, required: true },
    fsr1: { type: Number, required: false, default: 0 },
    fsr2: { type: Number, required: false, default: 0 },
    fsr3: { type: Number, required: false, default: 0 },
    fsr4: { type: Number, required: false, default: 0 },
    fsr5: { type: Number, required: false, default: 0 },
    fsr6: { type: Number, required: false, default: 0 },
    fsr7: { type: Number, required: false, default: 0 },
    fsr8: { type: Number, required: false, default: 0 },
    fsr9: { type: Number, required: false, default: 0 },
    bmi: { type: Number, required: false, default: null },
    label: { type: Number, required: false, default: null },
    posture: { type: String, required: false, default: null },
    confidence: { type: Number, required: false, default: 0 },
    occupied: { type: Boolean, required: false, default: false },
    sensorHealth: { type: mongoose.Schema.Types.Mixed, required: false, default: null },
    sessionId: { type: Number, required: false, default: 0 },
    timestamp: { type: Date, default: Date.now }
  },
  {
    versionKey: false
  }
);

fsrSensorDataSchema.index({ timestamp: -1 });

module.exports = mongoose.model('FsrSensorData', fsrSensorDataSchema, 'fsr_sensor_data');

