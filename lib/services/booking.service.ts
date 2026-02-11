import Booking, { IBooking } from '../models/Booking';
import connectDB from '../mongodb';

export class BookingService {
    static async getAllBookings(params: { page: number; limit: number; userId?: string; birdId?: string }) {
        await connectDB();
        const { page, limit, userId, birdId } = params;
        const skip = (page - 1) * limit;

        const query: any = {};
        if (userId) query.userId = userId;
        if (birdId) query.birdId = birdId;

        const [bookings, total] = await Promise.all([
            Booking.find(query)
                .populate('userId', 'name email')
                .populate('birdId', 'name model')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Booking.countDocuments(query),
        ]);

        return {
            bookings,
            pagination: {
                page,
                limit,
                total,
                pages: Math.ceil(total / limit),
            },
        };
    }

    static async getBookingById(id: string) {
        await connectDB();
        return Booking.findById(id).populate('userId').populate('birdId');
    }

    static async createBooking(bookingData: Partial<IBooking>) {
        await connectDB();
        const booking = new Booking(bookingData);
        await booking.save();
        return booking;
    }

    static async updateBooking(id: string, bookingData: Partial<IBooking>) {
        await connectDB();
        return Booking.findByIdAndUpdate(id, { $set: bookingData }, { new: true });
    }

    static async deleteBooking(id: string) {
        await connectDB();
        return Booking.findByIdAndDelete(id);
    }
}
