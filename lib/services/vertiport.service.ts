import Vertiport, { IVertiport } from '../models/Vertiport';
import connectDB from '../mongodb';

export class VertiportService {
    static async getAllVertiports() {
        await connectDB();
        return Vertiport.find().sort({ name: 1 });
    }

    static async getVertiportById(id: string) {
        await connectDB();
        return Vertiport.findById(id);
    }

    static async createVertiport(vertiportData: Partial<IVertiport>) {
        await connectDB();
        const vertiport = new Vertiport(vertiportData);
        await vertiport.save();
        return vertiport;
    }

    static async updateVertiport(id: string, vertiportData: Partial<IVertiport>) {
        await connectDB();
        return Vertiport.findByIdAndUpdate(id, { $set: vertiportData }, { new: true });
    }

    static async deleteVertiport(id: string) {
        await connectDB();
        return Vertiport.findByIdAndDelete(id);
    }
}
