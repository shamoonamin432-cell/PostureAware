const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  deviceId: {
    type: String,
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  sensor1: { type: Number, required: false },
  sensor2: { type: Number, required: false },
  sensor3: { type: Number, required: false },
  sensor4: { type: Number, required: false },
  sensor5: { type: Number, required: false },
  sensor6: { type: Number, required: false },
  sensor7: { type: Number, required: false },
  sensor8: { type: Number, required: false },
  sensor9: { type: Number, required: false },
  value: { type: Number, required: false }, // NodeMCU single value
}, {
  timestamps: true,
});

module.exports = mongoose.model('SensorData', sensorDataSchema);
