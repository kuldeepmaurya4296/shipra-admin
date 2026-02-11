import { NextRequest } from 'next/server';
import { BookingService } from '@/lib/services/booking.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');


        const userId = searchParams.get('userId') || undefined;
        const birdId = searchParams.get('birdId') || undefined;

        const result = await BookingService.getAllBookings({ page, limit, userId, birdId });
        return ApiResponse.success(result);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch bookings', 500, error);
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const booking = await BookingService.createBooking(body);
        return ApiResponse.success(booking, 'Booking created successfully', 201);
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to create booking', 400, error);
    }
}
