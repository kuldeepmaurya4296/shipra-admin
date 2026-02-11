import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    phone?: string;
    role?: 'user' | 'pilot' | 'admin';
    provider?: string;
    // Profile fields from mobile app
    whatsappNumber?: string;
    callingNumber?: string;
    aadharNumber?: string;
    panNumber?: string;
    dateOfBirth?: Date;
    gender?: string;
    currentAddress?: string;
    permanentAddress?: string;
    profileImage?: string;
    isVerified?: boolean;
    createdAt: Date;
    updatedAt?: Date;
}

const UserSchema = new Schema<IUser>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['user', 'pilot', 'admin'], default: 'user' },
    provider: { type: String },
    whatsappNumber: { type: String },
    callingNumber: { type: String },
    aadharNumber: { type: String },
    panNumber: { type: String },
    dateOfBirth: { type: Date },
    gender: { type: String },
    currentAddress: { type: String },
    permanentAddress: { type: String },
    profileImage: { type: String },
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date },
});

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
