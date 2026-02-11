import Bird, { IBird } from '../models/Bird';
import connectDB from '../mongodb';

export class BirdService {
    static async getAllBirds() {
        await connectDB();
        return Bird.find().sort({ createdAt: -1 });
    }

    static async getBirdById(id: string) {
        await connectDB();
        return Bird.findById(id);
    }

    static async createBird(birdData: IBird) {
        await connectDB();
        const bird = new Bird(birdData);
        await bird.save();
        return bird;
    }

    static async updateBird(id: string, birdData: Partial<IBird>) {
        await connectDB();
        return Bird.findByIdAndUpdate(id, { $set: birdData }, { new: true });
    }

    static async deleteBird(id: string) {
        await connectDB();
        return Bird.findByIdAndDelete(id);
    }
}
