const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    userEmail: { type: String, required: true },
    roomId: { type: String, required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    purpose: { type: String, required: true, trim: true, maxlength: 255 },
    participants: { type: Number, required: true, min: 1, validate: Number.isInteger },
    phone: { type: String, trim: true, match: /^\+?\d{9,15}$/ },
    status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
    cancelledBy: { type: String, enum: ['admin', 'user'] },
    slots: { type: [Date], select: false },
  },
  {
    timestamps: true,
    toJSON: { transform: (_doc, ret) => { delete ret.slots; delete ret.__v; return ret; } },
  }
);

// Satu slot di satu ruangan hanya boleh dimiliki satu booking aktif
bookingSchema.index(
  { roomId: 1, slots: 1 },
  { unique: true, partialFilterExpression: { status: 'confirmed' } }
);

module.exports = mongoose.model('Booking', bookingSchema);