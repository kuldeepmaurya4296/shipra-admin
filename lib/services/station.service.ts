import Station, { IStation } from '../models/Station';
import connectDB from '../mongodb';

export class StationService {
    static async getAllStations() {
        await connectDB();
        return Station.find().sort({ name: 1 });
    }

    static async getStationById(id: string) {
        await connectDB();
        return Station.findById(id);
    }

    static async createStation(stationData: Partial<IStation>) {
        await connectDB();
        const station = new Station(stationData);
        await station.save();
        return station;
    }

    static async updateStation(id: string, stationData: Partial<IStation>) {
        await connectDB();
        return Station.findByIdAndUpdate(id, { $set: stationData }, { new: true });
    }

    static async deleteStation(id: string) {
        await connectDB();
        return Station.findByIdAndDelete(id);
    }
}
