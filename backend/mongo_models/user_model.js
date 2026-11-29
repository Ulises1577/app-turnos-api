import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
    displayName: { type: String, required: true },
    username: { type: String, required: true, unique: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    phone: { type: String, default: '' },
    role: { 
        type: String, 
        enum: ['admin', 'barber', 'client', 'user'], 
        default: 'client',
        required: true 
    },
    specialties: [{ type: String }]
}, {
    versionKey: false,
    timestamps: true
});

const UserModel = mongoose.model('User', userSchema, 'users');
export default UserModel;