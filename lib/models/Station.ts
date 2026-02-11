import mongoose, { Schema, Document } from 'mongoose';

export interface IStation extends Document {
    _id: mongoose.Types.ObjectId;
    name: string;
    code: string;
    city: string;
    country: string;
    location: {
        lat: number;
        lng: number;
    };
    active: boolean;
    createdAt?: Date;
}

const StationSchema = new Schema<IStation>({
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    city: { type: String, required: true },
    country: { type: String, default: 'India' },
    location: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
    },
    active: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Station || mongoose.model<IStation>('Station', StationSchema);
