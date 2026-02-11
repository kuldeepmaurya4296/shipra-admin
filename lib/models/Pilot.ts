import mongoose, { Schema, Document } from 'mongoose';

export interface IPilot extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    phone?: string;
    licenseNumber: string;
    licenseExpiry: Date;
    experience: number; // years
    status: 'active' | 'inactive' | 'on-flight' | 'resting';
    assignedBird?: mongoose.Types.ObjectId;
    rating: number;
    totalFlights: number;
    profileImage?: string;
    address?: string;
    emergencyContact?: string;
    isVerified: boolean;
    createdAt: Date;
    updatedAt?: Date;
}

const PilotSchema = new Schema<IPilot>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    licenseNumber: { type: String, required: true, unique: true },
    licenseExpiry: { type: Date, required: true },
    experience: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive', 'on-flight', 'resting'], default: 'active' },
    assignedBird: { type: Schema.Types.ObjectId, ref: 'Bird' },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    totalFlights: { type: Number, default: 0 },
    profileImage: { type: String },
    address: { type: String },
    emergencyContact: { type: String },
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date },
});

export default mongoose.models.Pilot || mongoose.model<IPilot>('Pilot', PilotSchema);
