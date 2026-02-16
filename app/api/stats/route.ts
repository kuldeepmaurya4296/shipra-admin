import { BookingService } from '@/lib/services/booking.service';
import { UserService } from '@/lib/services/user.service';
import { BirdService } from '@/lib/services/bird.service';
import { VertiportService } from '@/lib/services/vertiport.service';
import { ApiResponse } from '@/lib/api-response';
import connectDB from '@/lib/mongodb';
import Booking from '@/lib/models/Booking';
import User from '@/lib/models/User';
import Bird from '@/lib/models/Bird';
import Pilot from '@/lib/models/Pilot';
import Vertiport from '@/lib/models/Vertiport';

export async function GET() {
    try {
        await connectDB();

        const [
            usersCount,
            pilotsCount,
            birdsCount,
            vertiportsCount,
            totalBookings,
            pendingBookings,
            activeFlights,
            recentBookingsRaw
        ] = await Promise.all([
            User.countDocuments(),
            Pilot.countDocuments(),
            Bird.countDocuments(),
            Vertiport.countDocuments(),
            Booking.countDocuments(),
            Booking.countDocuments({ status: 'pending' }),
            Booking.countDocuments({ status: 'confirmed' }), // Logic for active
            Booking.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name email'),
        ]);

        // Calculate total revenue
        const revenueResult = await Booking.aggregate([
            { $match: { status: { $in: ['confirmed', 'completed'] } } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
        ]);
        const revenue = revenueResult[0]?.total || 0;

        // Format recent bookings
        const recentBookings = recentBookingsRaw.map((booking: any) => ({
            id: booking._id.toString(),
            userName: booking.userId?.name || 'Unknown User',
            from: booking.from || 'N/A',
            to: booking.to,
            date: booking.date.toISOString(),
            amount: booking.amount,
            status: booking.status,
        }));

        return ApiResponse.success({
            stats: {
                users: usersCount,
                pilots: pilotsCount,
                birds: birdsCount,
                vertiports: vertiportsCount,
                bookings: totalBookings,
                revenue,
                activeFlights,
                pendingBookings,
            },
            recentBookings,
        });
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch dashboard statistics', 500, error);
    }
}
