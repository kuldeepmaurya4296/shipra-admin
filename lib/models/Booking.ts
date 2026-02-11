import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
    _id: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    birdNumber: string;
    from: string;
    to: string;
    date: Date;
    status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
    paymentId?: string;
    amount: number;
    birdId?: mongoose.Types.ObjectId;
    otp?: string;
    phone?: string;
    createdAt: Date;
}

const BookingSchema = new Schema<IBooking>({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    birdNumber: { type: String, required: true },
    from: { type: String, default: 'Downtown Airport' },
    to: { type: String, required: true },
    date: { type: Date, required: true },
    status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'confirmed' },
    paymentId: { type: String },
    amount: { type: Number, required: true },
    birdId: { type: Schema.Types.ObjectId, ref: 'Bird' },
    otp: { type: String },
    phone: { type: String },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
