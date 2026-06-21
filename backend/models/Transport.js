const mongoose = require('mongoose');

const transportSchema = new mongoose.Schema(
  {
    transportType: {
      type: String,
      required: true,
      enum: ['Bus', 'Train', 'Flight', 'Car', 'Bike'],
    },
    name: { type: String, required: true, trim: true },
    source: { type: String, required: true, trim: true },
    destination: { type: String, required: true, trim: true },
    departureTime: { type: String, required: true },
    arrivalTime: { type: String, required: true },
    duration: { type: String, required: true },
    travelDate: { type: Date, required: true },
    availableSeats: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    operator: { type: String, default: '' },
    amenities: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

transportSchema.index({ source: 1, destination: 1, transportType: 1, travelDate: 1 });

module.exports = mongoose.model('Transport', transportSchema);
