import mongoose, { Schema, Document } from 'mongoose';

export interface IBird {
    _id?: mongoose.Types.ObjectId;
    name: string;
    model: string;
    capacity: number;
    range: string;
    location: {
        lat: number;
        lng: number;
    };
    status: 'active' | 'maintenance' | 'in-air';
    imageUrl?: string;
    createdAt?: Date;
}

const BirdSchema = new Schema<IBird>({
    name: { type: String, required: true },
    model: { type: String, required: true },
    capacity: { type: Number, default: 4 },
    range: { type: String, default: '500km' },
    location: {
        lat: { type: Number, default: 28.7041 },
        lng: { type: Number, default: 77.1025 },
    },
    status: { type: String, enum: ['active', 'maintenance', 'in-air'], default: 'active' },
    imageUrl: { type: String },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Bird || mongoose.model<IBird>('Bird', BirdSchema);
