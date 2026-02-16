import mongoose, { Schema, Document } from 'mongoose';

// Force update timestamp
export interface IBooking extends Document {
    _id: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    birdNumber: string;
    from: string;
    to: string;
    date: Date;
    status: 'pending' | 'confirmed' | 'ongoing' | 'completed' | 'cancelled';
    paymentId?: string;
    amount: number;
    // New fields
    fromCoords?: {
        latitude: number;
        longitude: number;
    };
    toCoords?: {
        latitude: number;
        longitude: number;
    };
    pickupVerbiport?: {
        latitude: number;
        longitude: number;
    };
    dropVerbiport?: {
        latitude: number;
        longitude: number;
    };
    distance?: number;
    distanceType?: string;
    birdId?: mongoose.Types.ObjectId;
    pilotId?: mongoose.Types.ObjectId;
    otp?: string;
    phone?: string;
    whatsappNumber?: string;
    callingNumber?: string;
    aadharNumber?: string;
    panNumber?: string;
    currentAddress?: string;
    permanentAddress?: string;
    otherDetails?: string;
    bookForOther?: boolean;
    passengerName?: string;
    passengerPhone?: string;
    startTime?: Date;
    endTime?: Date;
    createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    birdNumber: { type: String, required: true },
    from: { type: String, default: 'Downtown Airport' },
    to: { type: String, required: true },
    // GPS Coordinates for pickup & drop
    fromCoords: {
        latitude: { type: Number },
        longitude: { type: Number },
    },
    toCoords: {
        latitude: { type: Number },
        longitude: { type: Number },
    },
    pickupVerbiport: {
        latitude: { type: Number },
        longitude: { type: Number },
    },
    dropVerbiport: {
        latitude: { type: Number },
        longitude: { type: Number },
    },
    date: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'ongoing', 'completed', 'cancelled'], default: 'confirmed' },
    paymentId: { type: String },
    amount: { type: Number, required: true },
    // Distance info
    distance: { type: Number }, // in km
    distanceType: { type: String, default: 'air_displacement' },
    birdId: { type: Schema.Types.ObjectId, ref: 'Bird' },
    pilotId: { type: Schema.Types.ObjectId, ref: 'Pilot' }, // Pilot assigned to this booking
    otp: { type: String },
    phone: { type: String },
    whatsappNumber: { type: String },
    callingNumber: { type: String },
    aadharNumber: { type: String },
    panNumber: { type: String },
    currentAddress: { type: String },
    permanentAddress: { type: String },
    otherDetails: { type: String },
    // Book for someone else
    bookForOther: { type: Boolean, default: false },
    passengerName: { type: String },
    passengerPhone: { type: String },
    startTime: { type: Date },
    endTime: { type: Date },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
