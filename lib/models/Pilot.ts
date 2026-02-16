import mongoose, { Schema, Document } from 'mongoose';

export interface IPilot extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    email: string;
    password: string;
    phone?: string;
    whatsappNumber?: string;
    callingNumber?: string;
    aadharNumber?: string;
    panNumber?: string;
    currentAddress?: string;
    permanentAddress?: string;
    otherDetails?: string;
    licenseNumber?: string;
    licenseExpiry?: Date;
    experience?: number; // years
    status: 'active' | 'inactive' | 'on-flight' | 'resting' | 'busy' | 'offline';
    assignedBird?: mongoose.Types.ObjectId;
    rating: number;
    totalFlights: number;
    profileImage?: string;
    address?: string; // Legacy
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
    whatsappNumber: { type: String },
    callingNumber: { type: String },
    aadharNumber: { type: String },
    panNumber: { type: String },
    currentAddress: { type: String },
    permanentAddress: { type: String },
    otherDetails: { type: String },
    licenseNumber: { type: String, unique: true, sparse: true }, // Made sparse/optional
    licenseExpiry: { type: Date }, // Made optional
    experience: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive', 'on-flight', 'resting', 'busy', 'offline'], default: 'active' }, // added busy, offline
    assignedBird: { type: Schema.Types.ObjectId, ref: 'Bird' },
    rating: { type: Number, default: 5, min: 0, max: 5 },
    totalFlights: { type: Number, default: 0 },
    profileImage: { type: String },
    address: { type: String }, // keeping this for backward compat if needed, but currentAddress is better
    emergencyContact: { type: String },
    isVerified: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date },
});

export default mongoose.models.Pilot || mongoose.model<IPilot>('Pilot', PilotSchema);
