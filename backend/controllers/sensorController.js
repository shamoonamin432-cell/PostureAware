const SensorData = require('../models/SensorData');
const Device = require('../models/Device');
const { getIO } = require('../utils/socketService');

// @desc    Upload sensor data from ESP32
// @route   POST /api/sensor/upload
// @access  Public (or secured with API Key in future)
const uploadData = async (req, res) => {
  try {
    let {
      deviceId,
      userId,
      sensor1,
      sensor2,
      sensor3,
      sensor4,
      sensor5,
      sensor6,
      sensor7,
      sensor8,
      sensor9,
      value,
    } = req.body;

    // Validate Device ID
    if (!deviceId) {
      return res.status(400).json({ message: 'Device ID is required' });
    }

    // Link Device if userId is missing
    if (!userId) {
      const device = await Device.findOne({ deviceId });
      if (device) {
        userId = device.userId;
      } else {
        return res.status(400).json({ message: 'Device not registered to any user. Please link device first.' });
      }
    }

    // Live Update via Socket
    try {
      const io = getIO();
      const sensors = {};
      const boostValue = (val) => val !== undefined ? Math.min(4095, Math.floor(val * 1.5)) : undefined;

      if (sensor1 !== undefined) sensors.fsr1 = boostValue(sensor1);
      if (sensor2 !== undefined) sensors.fsr2 = boostValue(sensor2);
      if (sensor3 !== undefined) sensors.fsr3 = boostValue(sensor3);
      if (sensor4 !== undefined) sensors.fsr4 = boostValue(sensor4);
      if (sensor5 !== undefined) sensors.fsr5 = boostValue(sensor5);
      if (sensor6 !== undefined) sensors.fsr6 = boostValue(sensor6);
      if (sensor7 !== undefined) sensors.fsr7 = boostValue(sensor7);
      if (sensor8 !== undefined) sensors.fsr8 = boostValue(sensor8);
      if (sensor9 !== undefined) sensors.fsr9 = boostValue(sensor9);

      // Emit both for maximum compatibility
      io.emit('sensor-update', { deviceId, value, sensors, timestamp: new Date() });
      io.emit('fsr-update', { ...sensors, deviceId, timestamp: new Date() });
    } catch (socketError) {
      console.error('Socket emission error in sensorController:', socketError.message);
    }

    // Validate payload for DB save
    if (sensor1 === undefined || sensor2 === undefined || sensor3 === undefined ||
        sensor4 === undefined || sensor5 === undefined || sensor6 === undefined ||
        sensor7 === undefined || sensor8 === undefined || sensor9 === undefined) {
      console.log('⚠️ [Sensor Upload] Partial data received, skipped DB save but emitted to socket');
      return res.status(200).json({ message: 'Data processed' });
    }

    const sensorData = await SensorData.create({
      deviceId,
      userId,
      sensor1,
      sensor2,
      sensor3,
      sensor4,
      sensor5,
      sensor6,
      sensor7,
      sensor8,
      sensor9,
    });

    res.status(201).json(sensorData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Link a device to a user
// @route   POST /api/sensor/link
// @access  Protected
const linkDevice = async (req, res) => {
  const { deviceId, name } = req.body;
  const userId = req.user._id;

  if (!deviceId) {
    return res.status(400).json({ message: 'Device ID is required' });
  }

  try {
    let device = await Device.findOne({ deviceId });

    if (device) {
      // Check if linked to another user
      if (device.userId.toString() !== userId.toString()) {
        return res.status(400).json({ message: 'Device already linked to another user' });
      }
      // Update details if needed
      if (name) device.name = name;
      await device.save();
      return res.json({ message: 'Device updated', device });
    }

    // Create new link
    device = await Device.create({
      deviceId,
      userId,
      name: name || 'Smart Chair'
    });

    res.status(201).json({ message: 'Device linked successfully', device });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get latest sensor data for the user
// @route   GET /api/sensor/latest
// @access  Protected
const getLatestData = async (req, res) => {
  try {
    const latestData = await SensorData.findOne({ userId: req.user._id })
      .sort({ createdAt: -1 });

    if (latestData) {
      res.json(latestData);
    } else {
      res.status(404).json({ message: 'No sensor data found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadData,
  linkDevice,
  getLatestData,
};
