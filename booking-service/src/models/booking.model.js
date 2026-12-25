const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
    {
        userId: { 
            type: String, required: true, index: true 
        },
        roomId: { 
            type: String, required: true
        },
        startTime: { 
            type: Date, required: true
        },
        endTime: {
            type: Date, required: true
        },
        purpose: {
            type: String, required:true, trim:true, maxlength: 255
        },
        status: {
            type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed'
        },
        slots: {
            type: [Date], select: false
        },
    },
    {
        timestamps: true,
        toJSON: {
            transform: (_doc, ret) => {
                delete ret.slots; delete ret.__v; return ret;
            }
        },
    }
);

bookingSchema.index(
    {
        roomId: 1,
        slots: 1,
    },
    {
        unique: true,
        partialFilterExpression: {
            status: 'confirmed'
        }
    },
);

module.exports = mongoose.model('Booking', bookingSchema);