import Pilot, { IPilot } from '../models/Pilot';
import connectDB from '../mongodb';

export class PilotService {
    static async getAllPilots() {
        await connectDB();
        return Pilot.find().populate('assignedBird').sort({ createdAt: -1 });
    }

    static async getPilotById(id: string) {
        await connectDB();
        return Pilot.findById(id).populate('assignedBird');
    }

    static async createPilot(pilotData: Partial<IPilot>) {
        await connectDB();
        const bcrypt = require('bcryptjs');
        if (pilotData.password) {
            pilotData.password = await bcrypt.hash(pilotData.password, 10);
        }
        const pilot = new Pilot(pilotData);
        await pilot.save();
        return pilot;
    }

    static async updatePilot(id: string, pilotData: Partial<IPilot>) {
        await connectDB();
        if (pilotData.password) {
            const bcrypt = require('bcryptjs');
            pilotData.password = await bcrypt.hash(pilotData.password, 10);
        }
        return Pilot.findByIdAndUpdate(id, { $set: pilotData }, { new: true });
    }

    static async deletePilot(id: string) {
        await connectDB();
        return Pilot.findByIdAndDelete(id);
    }
}
