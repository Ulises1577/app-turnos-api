import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const appointmentSchema = new Schema({
    clientId: { type: Schema.Types.ObjectId, ref: 'User' },
    clientUsername: { type: String },
    clientName: { type: String, required: true },
    clientEmail: { type: String, required: true },
    clientPhone: { type: String, default: '' },

    barberId: { type: Schema.Types.ObjectId, ref: 'User' },
    barberUsername: { type: String, default: '' },
    barberName: { type: String, default: '' },

    service: { type: String, required: true },
    price: { type: Number, default: 0 },
    date: { type: Date, required: true },
    durationMinutes: { type: Number, default: 45 },

    status: {
        type: String,
        enum: ['pending', 'confirmed', 'completed', 'cancelled'],
        default: 'pending'
    },

    notes: { type: String, default: '' }, // Notas u observaciones del corte por el barbero

    rating: {
        stars: { type: Number, min: 1, max: 5 },
        comment: { type: String, default: '' },
        createdAt: { type: Date }
    }
}, { 
    timestamps: true,
    versionKey: false 
});

export const AppointmentModel = model('Appointment', appointmentSchema);
export default AppointmentModel;
