import { NextRequest } from 'next/server';
import { StationService } from '@/lib/services/station.service';
import { ApiResponse } from '@/lib/api-response';

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const station = await StationService.getStationById(id);
        if (!station) return ApiResponse.error('Station not found', 404);
        return ApiResponse.success(station);
    } catch (error: any) {
        return ApiResponse.error('Failed to fetch station', 500, error);
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const station = await StationService.updateStation(id, body);
        if (!station) return ApiResponse.error('Station not found', 404);
        return ApiResponse.success(station, 'Station updated successfully');
    } catch (error: any) {
        return ApiResponse.error(error.message || 'Failed to update station', 400, error);
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const station = await StationService.deleteStation(id);
        if (!station) return ApiResponse.error('Station not found', 404);
        return ApiResponse.success(null, 'Station deleted successfully');
    } catch (error: any) {
        return ApiResponse.error('Failed to delete station', 500, error);
    }
}
