import mongoose, { Schema, Document } from 'mongoose';

export interface IVertiport extends Document {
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

const VertiportSchema = new Schema<IVertiport>({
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

// Using 'Verbiport' model name to match Mobile App schema and collection
export default mongoose.models.Verbiport || mongoose.model<IVertiport>('Verbiport', VertiportSchema);
