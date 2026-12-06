import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const serviceSchema = new Schema({
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, default: '' },
    price: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, default: 45, min: 10 },
    image: { type: String, default: '', trim: true },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true,
    versionKey: false
});

export const ServiceModel = model('Service', serviceSchema);
export default ServiceModel;
