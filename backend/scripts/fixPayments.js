const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Payment = require('../models/Payment');

async function migrate() {
  try {
    await mongoose.connect('mongodb+srv://221370190:221370190@cluster0.8fdjixg.mongodb.net/postureaware');
    console.log('Connected to DB...');

    const appointments = await Appointment.find({ status: 'booked' });
    console.log(`Found ${appointments.length} booked appointments.`);

    for (const appt of appointments) {
      const existingPayment = await Payment.findOne({ appointment: appt._id });
      if (!existingPayment) {
        await Payment.create({
          user: appt.userId,
          appointment: appt._id,
          amount: appt.amount,
          paymentMethod: 'card',
          paymentStatus: 'success',
          transactionId: appt.paymentIntentId || `MIG-${appt._id}`,
          description: 'Appointment Payment (Auto-Migrated)',
          currency: 'pkr'
        });
        console.log('Created payment record for appointment:', appt._id);
      }
    }
    console.log('Migration complete!');
    process.exit(0);
  } catch (err) {
    console.error('Migration failed:', err);
    process.exit(1);
  }
}

migrate();
