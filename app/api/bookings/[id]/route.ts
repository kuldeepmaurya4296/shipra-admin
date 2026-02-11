import { NextRequest } from 'next/server';
import { BookingService } from '@/lib/services/booking.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const booking = await BookingService.getBookingById(id);
        if (!booking) return ApiResponse.error('Booking not found', 404);
        return ApiResponse.success(booking);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch booking', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const booking = await BookingService.updateBooking(id, body);
        if (!booking) return ApiResponse.error('Booking not found', 404);
        return ApiResponse.success(booking, 'Booking updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update booking', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const booking = await BookingService.deleteBooking(id);
        if (!booking) return ApiResponse.error('Booking not found', 404);
        return ApiResponse.success(null, 'Booking deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete booking', 500, error);
    }
}
